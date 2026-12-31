import type { CheckSmsPayload, FormApiResponse, SmsPhonePayload, SubmitFormPayload } from '@/lib/forms/api'

const NETWORK_ERROR = 'Что-то пошло не так. Пожалуйста, попробуйте еще раз.'

async function postJson(url: string, body: unknown): Promise<FormApiResponse> {
    try {
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify(body)
        })

        const data = await res.json()
        if (data?.status === 'ok' || data?.status === 'error') {
            return data
        }
    } catch {
        return { status: 'error', error: NETWORK_ERROR }
    }

    return { status: 'error', error: NETWORK_ERROR }
}

function withPageMock(path: string) {
    if (typeof window === 'undefined') return path
    const mock = new URLSearchParams(window.location.search).get('mock')
    if (mock !== 'error') return path
    const url = new URL(path, window.location.origin)
    url.searchParams.set('mock', mock)
    return `${url.pathname}${url.search}`
}

let pageSession: Promise<FormApiResponse> | null = null

function openSession() {
    pageSession ??= postJson('/api/forms/session/', {})
    return pageSession
}

async function requestSms(path: string, payload: SmsPhonePayload) {
    if (pageSession) await pageSession
    return postJson(path, payload)
}

export const formClient = {
    openSession,
    presendSms: (payload: SmsPhonePayload) => requestSms('/api/forms/presend-sms/', payload),
    sendSms: (payload: SmsPhonePayload) => requestSms('/api/forms/send-sms/', payload),
    checkSms: (payload: CheckSmsPayload) => postJson('/api/forms/check-sms/', payload),
    submit: (payload: SubmitFormPayload) => postJson(withPageMock(`/api/forms/submit/${payload.formId}/`), payload)
}
