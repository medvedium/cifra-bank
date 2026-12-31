import * as z from 'zod'
import sms from '../../../content/common/sms.json'
import bitrixConfig from '../../../content/common/bitrix-forms.json'
import { getFormContent } from '@/lib/content/loader'
import { BITRIX_FORM_ENDPOINTS } from '@/lib/endpoints'
import type { FormApiError, FormApiResponse } from '@/lib/forms/api'
import { formRegistry } from '@/lib/forms/registry'
import type { FormId, FormValues } from '@/lib/forms/types'
import { isNextPagePath, withTrailingSlash } from '@/lib/helpers/siteUrl'

const REQUEST_TIMEOUT_MS = 20_000
const FALLBACK_ERROR = 'Что-то пошло не так. Пожалуйста, попробуйте еще раз.'
const SUBMIT_ERROR = 'Не удалось отправить заявку'

const FORWARDED_HEADERS = [
    'user-agent',
    'x-forwarded-for',
    'x-real-ip',
    'x-qrator-ip-source',
    'x-qrator-geoip'
] as const

const TRACKING_PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'transaction_id']

type BitrixFormConfig = {
    formId: string
    partnerFormId?: string
    pagePath: string
    fields: Record<string, string[]>
}

const forms: Record<FormId, BitrixFormConfig> = bitrixConfig.forms

type BitrixPayload = {
    success?: string | boolean
    status?: string
    code?: string | number
    description?: string | null
    error?: string | null
    attempts?: number
}

const formIdSchema = z.enum(Object.keys(formRegistry) as [FormId, ...FormId[]])
const phoneSchema = z.string().max(32)
const codeSchema = z.string().regex(/^\d{6}$/)

const smsPhonePayload = z.object({ formId: formIdSchema, phone: phoneSchema })
const checkSmsPayload = smsPhonePayload.extend({ code: codeSchema })
const submitPayload = z.object({
    formId: formIdSchema,
    fields: z.record(z.string(), z.union([z.string().max(500), z.boolean()])),
    code: codeSchema.optional()
})

export function getBitrixOrigin() {
    const value = process.env.BITRIX_ORIGIN?.trim()
    if (!value) return null
    const url = new URL(value)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') {
        throw new Error('BITRIX_ORIGIN must be an http(s) URL')
    }
    return url.origin
}

function digitsOf(value: string) {
    return value.replace(/\D/g, '')
}

function formatPhone(value: string) {
    const digits = digitsOf(value)
    if (digits.length !== 11) return value
    return `+7 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7, 9)}-${digits.slice(9)}`
}

function smsError(code: string, message?: string | null): FormApiError {
    const fallback = (sms as Record<string, string>)[`sms_errors_${code}`]
    return { status: 'error', code, error: message || fallback || FALLBACK_ERROR }
}

function validatePhone(phone: string): FormApiError | null {
    const digits = digitsOf(phone)
    if (!digits) return smsError('phoneempty')
    if (digits.length !== 11 || !digits.startsWith('7')) return smsError('phoneformat')
    return null
}

function readReferer(request: Request) {
    const referer = request.headers.get('referer')
    if (!referer) return null
    try {
        return new URL(referer)
    } catch {
        return null
    }
}

function trackingParams(referer: URL | null) {
    const params = new URLSearchParams()
    if (!referer) return params
    for (const name of TRACKING_PARAMS) {
        const value = referer.searchParams.get(name)
        if (value) params.set(name, value.slice(0, 200))
    }
    return params
}

/** Один диалог с Bitrix: cookie, полученные в цепочке запросов, идут дальше и возвращаются браузеру. */
export class BitrixSession {
    private readonly cookies = new Map<string, string>()
    private readonly setCookies: string[] = []
    private readonly headers: Record<string, string> = {}
    readonly pagePath: string
    readonly tracking: URLSearchParams

    constructor(
        private readonly origin: string,
        request: Request,
        defaultPath = '/private-banking/'
    ) {
        for (const pair of (request.headers.get('cookie') ?? '').split(';')) {
            const index = pair.indexOf('=')
            if (index > 0) this.cookies.set(pair.slice(0, index).trim(), pair.slice(index + 1).trim())
        }

        for (const name of FORWARDED_HEADERS) {
            const value = request.headers.get(name)
            if (value) this.headers[name] = value
        }

        const referer = readReferer(request)
        this.pagePath = referer && isNextPagePath(referer.pathname) ? withTrailingSlash(referer.pathname) : defaultPath
        this.tracking = trackingParams(referer)
        this.headers.referer = `${origin}${this.pagePath}`
    }

    private async send(path: string, init: { method: 'GET' | 'POST'; params?: URLSearchParams }) {
        const url = new URL(path, this.origin)
        const headers = new Headers(this.headers)
        if (this.cookies.size) {
            headers.set('cookie', Array.from(this.cookies, ([name, value]) => `${name}=${value}`).join('; '))
        }

        let body: string | undefined
        if (init.params && init.method === 'GET') url.search = init.params.toString()
        if (init.params && init.method === 'POST') {
            headers.set('content-type', 'application/x-www-form-urlencoded; charset=UTF-8')
            body = init.params.toString()
        }

        const response = await fetch(url, {
            method: init.method,
            headers,
            body,
            cache: 'no-store',
            redirect: 'manual',
            signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
        })

        for (const cookie of response.headers.getSetCookie()) {
            this.setCookies.push(cookie)
            const pair = cookie.split(';', 1)[0]
            const index = pair.indexOf('=')
            if (index > 0) this.cookies.set(pair.slice(0, index).trim(), pair.slice(index + 1).trim())
        }

        if (!response.ok) throw new Error(`Bitrix ${url.pathname} responded ${response.status}`)
        return response.text()
    }

    async call(path: string, method: 'GET' | 'POST', params: URLSearchParams): Promise<BitrixPayload> {
        const text = await this.send(path, { method, params })
        const data: unknown = JSON.parse(text.trim())
        if (!data || typeof data !== 'object') throw new Error(`Bitrix ${path} returned an empty response`)
        return data as BitrixPayload
    }

    /** Bitrix ставит отметку открытия страницы только при рендере своей HTML-страницы. */
    async openPage() {
        const path = process.env.BITRIX_SESSION_PATH?.trim() || bitrixConfig.sessionPath
        const params = this.tracking.size ? this.tracking : undefined
        await this.send(path, { method: 'GET', params })
    }

    respond(body: FormApiResponse, status = 200) {
        const response = Response.json(body, { status, headers: { 'cache-control': 'no-store' } })
        for (const cookie of this.setCookies) response.headers.append('set-cookie', cookie)
        return response
    }
}

function errorFrom(payload: BitrixPayload, fallbackCode: string) {
    const code = typeof payload.code === 'string' && payload.code ? payload.code : fallbackCode
    const message = payload.description ?? payload.error
    return smsError(code, typeof message === 'string' ? message : null)
}

export async function bitrixOpenSession(origin: string, request: Request) {
    const session = new BitrixSession(origin, request)
    try {
        await session.openPage()
        return session.respond({ status: 'ok' })
    } catch (error) {
        console.error('Bitrix session init failed', error)
        return session.respond({ status: 'error', error: FALLBACK_ERROR }, 502)
    }
}

export async function bitrixSendSms(origin: string, request: Request, body: unknown) {
    const parsed = smsPhonePayload.safeParse(body)
    if (!parsed.success) return Response.json(smsError('phoneformat'), { status: 400 })

    const { formId, phone } = parsed.data
    const invalid = validatePhone(phone)
    if (invalid) return Response.json(invalid)

    const session = new BitrixSession(origin, request, forms[formId].pagePath)
    const params = new URLSearchParams({ phone: formatPhone(phone) })

    try {
        const check = await session.call(BITRIX_FORM_ENDPOINTS.presendSms, 'GET', params)
        if (check.success !== 'true' && check.success !== true) {
            if (check.code === 'nopage') {
                await session.openPage()
                return session.respond({
                    status: 'error',
                    code: 'nopage',
                    error: 'Сессия обновлена. Отправьте заявку ещё раз через несколько секунд.'
                })
            }
            return session.respond(errorFrom(check, 'checkerror'))
        }

        const sent = await session.call(BITRIX_FORM_ENDPOINTS.sendSms, 'GET', params)
        if (sent.status !== 'ok') return session.respond(errorFrom(sent, 'sendsms'))

        const now = Date.now()
        return session.respond({
            status: 'ok',
            resendAt: now + Number(sms.sms_resend_limit) * 1000,
            expiresAt: now + Number(sms.sms_try_limit) * 1000,
            maxAttempts: Number(sms.sms_try_count)
        })
    } catch (error) {
        console.error('Bitrix SMS send failed', error)
        return session.respond({ status: 'error', error: FALLBACK_ERROR }, 502)
    }
}

export async function bitrixCheckSms(origin: string, request: Request, body: unknown) {
    const parsed = checkSmsPayload.safeParse(body)
    if (!parsed.success) return Response.json(smsError('codeshort'), { status: 400 })

    const { formId, phone, code } = parsed.data
    const invalid = validatePhone(phone)
    if (invalid) return Response.json(invalid)

    const session = new BitrixSession(origin, request, forms[formId].pagePath)
    try {
        const result = await session.call(
            BITRIX_FORM_ENDPOINTS.checkSms,
            'GET',
            new URLSearchParams({ phone: formatPhone(phone), sms: code })
        )
        if (result.status === 'ok') return session.respond({ status: 'ok' })

        const error = errorFrom(result, 'codewrong')
        if (typeof result.attempts === 'number') {
            const maxAttempts = Number(sms.sms_try_count)
            error.maxAttempts = maxAttempts
            error.attempts = Math.min(maxAttempts, Math.max(0, maxAttempts - result.attempts))
        }
        return session.respond(error)
    } catch (error) {
        console.error('Bitrix SMS check failed', error)
        return session.respond({ status: 'error', error: FALLBACK_ERROR }, 502)
    }
}

export function toBitrixFormData(formId: FormId, fields: FormValues, code: string, pagePath: string) {
    const config = forms[formId]
    const definition = formRegistry[formId]
    const bitrixFormId =
        pagePath.startsWith('/partners/') && config.partnerFormId ? config.partnerFormId : config.formId
    const data = new URLSearchParams({ form_id: bitrixFormId })

    for (const [name, targets] of Object.entries(config.fields)) {
        const value = fields[name]
        if (value === undefined || value === false) continue
        const mapped = value === true ? 'on' : name === definition.phoneField ? formatPhone(value) : value
        for (const target of targets) data.set(target, mapped)
    }

    data.set('sms', code)
    return data
}

export async function bitrixSubmit(origin: string, request: Request, formId: string, body: unknown) {
    const parsed = submitPayload.safeParse(body)
    if (!parsed.success || parsed.data.formId !== formId) {
        return Response.json({ status: 'error', error: SUBMIT_ERROR }, { status: 400 })
    }

    const { fields, code } = parsed.data
    const definition = formRegistry[parsed.data.formId]
    const values = definition.schema.safeParse(fields)
    const content = await getFormContent(parsed.data.formId)
    const accepted: FormValues = values.success ? values.data : {}
    const consentsAccepted = content.consents.every((consent) => !consent.required || accepted[consent.name] === true)
    if (!values.success || !consentsAccepted || !code) {
        return Response.json({ status: 'error', error: SUBMIT_ERROR }, { status: 400 })
    }

    const session = new BitrixSession(origin, request, forms[parsed.data.formId].pagePath)
    const data = toBitrixFormData(parsed.data.formId, accepted, code, session.pagePath)
    for (const [name, value] of session.tracking) data.set(name, value)

    try {
        const result = await session.call(BITRIX_FORM_ENDPOINTS.sendData, 'POST', data)
        if (result.status === 'ok') return session.respond({ status: 'ok' })
        return session.respond({ status: 'error', error: SUBMIT_ERROR })
    } catch (error) {
        console.error('Bitrix form submit failed', error)
        return session.respond({ status: 'error', error: SUBMIT_ERROR }, 502)
    }
}
