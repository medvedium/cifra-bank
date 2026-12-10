import { CheckSmsPayload, FormApiResponse, FormClient, SendSmsPayload, SubmitFormPayload } from '@/lib/forms/types'
import { withMockQuery } from '@/lib/forms/mockFlags'

async function postJson(url: string, body: unknown): Promise<FormApiResponse> {
    try {
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(body)
        })
        const data = (await res.json().catch(() => null)) as FormApiResponse | null
        if (data && (data.status === 'error' || (res.ok && data.status === 'ok'))) return data
    } catch {
        // Network errors must not expose request data.
    }
    return { status: 'error', error: 'Что-то пошло не так. Попробуйте ещё раз' }
}


export const formClient: FormClient = {
    presendSms(payload: SendSmsPayload) {
        return postJson(withMockQuery('/api/forms/presend-sms', 'presendSms'), payload)
    },

    sendSms(payload: SendSmsPayload) {
        return postJson(withMockQuery('/api/forms/send-sms', 'sendSms'), payload)
    },

    checkSms(payload: CheckSmsPayload) {
        return postJson(withMockQuery('/api/forms/check-sms', 'checkSms'), payload)
    },

    submit(payload: SubmitFormPayload) {
        const url = withMockQuery(`/api/forms/submit/${encodeURIComponent(payload.formId)}`)
        return postJson(url, payload.fields)
    },
}