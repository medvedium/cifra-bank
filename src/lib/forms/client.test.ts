import { afterEach, describe, expect, it, vi } from 'vitest'
import { formClient } from './client'

afterEach(() => {
    vi.unstubAllGlobals()
})

describe('formClient', () => {
    it('обращается к /api/forms со слэшем и открывает сессию один раз', async () => {
        const fetchMock = vi.fn(async () => Response.json({ status: 'ok' }))
        vi.stubGlobal('fetch', fetchMock)
        const payload = { formId: 'private-request' as const, phone: '+7 (999) 123-45-67' }

        void formClient.openSession()
        void formClient.openSession()
        await formClient.presendSms(payload)
        await formClient.sendSms(payload)
        await formClient.checkSms({ ...payload, code: '123456' })
        await formClient.submit({ formId: 'private-request', fields: {}, code: '123456' })

        expect(fetchMock.mock.calls.map((call) => (call as unknown[])[0])).toEqual([
            '/api/forms/session/',
            '/api/forms/presend-sms/',
            '/api/forms/send-sms/',
            '/api/forms/check-sms/',
            '/api/forms/submit/private-request/'
        ])
    })
})
