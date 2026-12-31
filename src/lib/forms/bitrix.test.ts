// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { POST as checkSms } from '@/app/api/forms/check-sms/route'
import { POST as presendSms } from '@/app/api/forms/presend-sms/route'
import { POST as sendSms } from '@/app/api/forms/send-sms/route'
import { POST as openSession } from '@/app/api/forms/session/route'
import { POST as submit } from '@/app/api/forms/submit/[formId]/route'
import { getFormsBackend } from './server'

type Call = { url: URL; method: string; headers: Headers; body: URLSearchParams }

const phone = '+7 (999) 123-45-67'
const fields = { firstname: 'Иван', tel: phone, email: 'ivan@example.com', privacy: true, marketing: false }

let calls: Call[]

function mockBitrix(responses: Record<string, unknown>, setCookie?: string) {
    vi.stubGlobal(
        'fetch',
        vi.fn(async (input: URL, init: RequestInit) => {
            const url = new URL(input)
            calls.push({
                url,
                method: init.method ?? 'GET',
                headers: new Headers(init.headers),
                body: new URLSearchParams(typeof init.body === 'string' ? init.body : '')
            })
            const headers = new Headers()
            if (setCookie && calls.length === 1) headers.append('set-cookie', setCookie)
            const payload = responses[url.pathname]
            return new Response(typeof payload === 'string' ? payload : JSON.stringify(payload), { headers })
        })
    )
}

function post(path: string, body: unknown, headers: Record<string, string> = {}) {
    return new Request(`https://bank.test${path}`, {
        method: 'POST',
        headers: {
            host: 'bank.test',
            origin: 'https://bank.test',
            cookie: 'PHPSESSID=abc',
            referer: 'https://bank.test/private-banking/?utm_source=mail',
            'x-qrator-geoip': 'RU',
            ...headers
        },
        body: JSON.stringify(body)
    })
}

function submitRequest(body: unknown, headers?: Record<string, string>) {
    return submit(post('/api/forms/submit/private-request/', body, headers), {
        params: Promise.resolve({ formId: 'private-request' })
    })
}

beforeEach(() => {
    calls = []
    vi.stubEnv('BITRIX_ORIGIN', 'https://bitrix.test')
    vi.stubEnv('FORMS_API_MODE', '')
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
})

afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
})

describe('формы через Bitrix', () => {
    it('открывает сессию страницей Bitrix и возвращает cookie браузеру', async () => {
        mockBitrix({ '/': '<html></html>' }, 'PHPSESSID=new; path=/; HttpOnly')

        const response = await openSession(post('/api/forms/session/', {}))

        expect(calls[0].url.pathname).toBe('/')
        expect(calls[0].url.searchParams.get('utm_source')).toBe('mail')
        expect(calls[0].headers.get('cookie')).toBe('PHPSESSID=abc')
        expect(response.headers.getSetCookie()).toEqual(['PHPSESSID=new; path=/; HttpOnly'])
    })

    it.each([presendSms, sendSms])('проверяет номер и отправляет СМС в одной сессии', async (handler) => {
        mockBitrix(
            {
                '/ajax/presendSms.php': { success: 'true', code: 'checkdone' },
                '/ajax/sendSms.php': { success: 'true', status: 'ok', code: 654321 }
            },
            'PHPSESSID=fresh; path=/'
        )

        const response = await handler(post('/api/forms/presend-sms/', { formId: 'private-request', phone }))
        const data = await response.json()

        expect(calls.map((call) => call.url.pathname)).toEqual(['/ajax/presendSms.php', '/ajax/sendSms.php'])
        expect(calls[0].url.searchParams.get('phone')).toBe(phone)
        expect(calls[1].headers.get('cookie')).toBe('PHPSESSID=fresh')
        expect(calls[1].headers.get('referer')).toBe('https://bitrix.test/private-banking/')
        expect(calls[1].headers.get('x-qrator-geoip')).toBe('RU')
        expect(data.status).toBe('ok')
        expect(data.resendAt).toBeGreaterThan(Date.now())
        expect(JSON.stringify(data)).not.toContain('654321')
    })

    it('не отправляет СМС, если проверка Bitrix не прошла', async () => {
        mockBitrix({ '/ajax/presendSms.php': { success: 'false', code: 'resend', description: 'Подождите' } })

        const response = await presendSms(post('/api/forms/presend-sms/', { formId: 'private-request', phone }))

        expect(calls).toHaveLength(1)
        await expect(response.json()).resolves.toEqual({ status: 'error', code: 'resend', error: 'Подождите' })
    })

    it('восстанавливает сессию, если Bitrix не видел открытия страницы', async () => {
        mockBitrix({
            '/ajax/presendSms.php': { success: 'false', code: 'nopage', description: null },
            '/': '<html></html>'
        })

        const response = await presendSms(post('/api/forms/presend-sms/', { formId: 'private-request', phone }))

        expect(calls.map((call) => call.url.pathname)).toEqual(['/ajax/presendSms.php', '/'])
        await expect(response.json()).resolves.toMatchObject({ status: 'error', code: 'nopage' })
    })

    it('переводит оставшиеся попытки Bitrix в использованные', async () => {
        mockBitrix({ '/ajax/checkSms.php': { status: 'error', code: 'codewrong', error: 'Неверно', attempts: 2 } })

        const response = await checkSms(
            post('/api/forms/check-sms/', { formId: 'private-request', phone, code: '111111' })
        )

        expect(calls[0].url.searchParams.get('sms')).toBe('111111')
        await expect(response.json()).resolves.toEqual({
            status: 'error',
            code: 'codewrong',
            error: 'Неверно',
            attempts: 1,
            maxAttempts: 3
        })
    })

    it('отправляет заявку в sendData.php с полями Bitrix', async () => {
        mockBitrix({ '/ajax/sendData.php': { status: 'ok', addDealResult: '{"result":1}' } })

        const response = await submitRequest({ formId: 'private-request', fields, code: '123456' })

        expect(calls[0].method).toBe('POST')
        expect(Object.fromEntries(calls[0].body)).toEqual({
            form_id: 'private-banking',
            fullname: 'Иван',
            tel: phone,
            email: 'ivan@example.com',
            confirm_data: 'on',
            confirm_policy: 'on',
            sms: '123456',
            utm_source: 'mail'
        })
        await expect(response.json()).resolves.toEqual({ status: 'ok' })
    })

    it('со страницы партнёра отправляет форму partners', async () => {
        mockBitrix({ '/ajax/sendData.php': { status: 'ok' } })

        await submitRequest(
            { formId: 'private-request', fields, code: '123456' },
            { referer: 'https://bank.test/partners/avto/' }
        )

        expect(calls[0].body.get('form_id')).toBe('partners')
        expect(calls[0].headers.get('referer')).toBe('https://bitrix.test/partners/avto/')
    })

    it('отклоняет заявку без кода или обязательного согласия', async () => {
        mockBitrix({})

        expect((await submitRequest({ formId: 'private-request', fields })).status).toBe(400)
        expect(
            (await submitRequest({ formId: 'private-request', fields: { ...fields, privacy: false }, code: '123456' }))
                .status
        ).toBe(400)
        expect(calls).toHaveLength(0)
    })

    it('возвращает ошибку при сбое Bitrix', async () => {
        mockBitrix({ '/ajax/sendData.php': '<html>error</html>' })

        const response = await submitRequest({ formId: 'private-request', fields, code: '123456' })

        expect(response.status).toBe(502)
        await expect(response.json()).resolves.toMatchObject({ status: 'error' })
    })

    it('не принимает запрос с чужого сайта', async () => {
        mockBitrix({})

        const response = await presendSms(
            post('/api/forms/presend-sms/', { formId: 'private-request', phone }, { origin: 'https://evil.test' })
        )

        expect(response.status).toBe(403)
        expect(calls).toHaveLength(0)
    })
})

describe('выбор обработчика форм', () => {
    it('в production без BITRIX_ORIGIN не включает заглушки сам', async () => {
        vi.stubEnv('BITRIX_ORIGIN', '')
        vi.stubEnv('NODE_ENV', 'production')

        expect(getFormsBackend()).toEqual({ mode: 'off' })
        const response = await presendSms(post('/api/forms/presend-sms/', { formId: 'private-request', phone }))
        expect(response.status).toBe(503)

        vi.stubEnv('FORMS_API_MODE', 'mock')
        expect(getFormsBackend()).toEqual({ mode: 'mock' })
    })
})
