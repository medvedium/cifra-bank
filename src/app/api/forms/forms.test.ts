import { afterEach, describe, expect, it, vi } from 'vitest'
import { formClient } from '@/lib/forms/client'
import { POST as presend } from './presend-sms/route'
import { POST as send } from './send-sms/route'
import { POST as check } from './check-sms/route'
import { POST as submit } from './submit/[formId]/route'

function request(path: string, body: unknown = { phone: 'secret-phone', sms: '123456' }) {
    return new Request(`http://localhost/api/forms/${path}`, {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body)
    })
}

afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    window.history.replaceState(null, '', '/')
})

describe('forms API stubs', () => {
    it('succeeds independently and checks the fixed code', async () => {
        expect(await (await presend(request('presend-sms'))).json()).toEqual({ status: 'ok' })
        expect(await (await send(request('send-sms'))).json()).toEqual({ status: 'ok' })
        expect(await (await check(request('check-sms'))).json()).toEqual({ status: 'ok' })
        expect(await (await check(request('check-sms', { sms: '000000' }))).json()).toMatchObject({ status: 'error', code: 'codewrong' })
        expect(await (await check(request('check-sms', null))).json()).toMatchObject({ status: 'error', code: 'codewrong' })
        expect(await (await submit(request('submit/demo'))).json()).toEqual({ status: 'ok' })
    })

    it.each(['resend', 'smstime', 'error'])('forces %s for SMS sending operations', async code => {
        for (const handler of [presend, send]) {
            expect(await (await handler(request(`send-sms?mock=${code}`))).json()).toMatchObject({ status: 'error', code })
        }
    })

    it.each(['codewrong', 'noattempts', 'codeexpired', 'error'])('forces %s when checking', async code => {
        expect(await (await check(request(`check-sms?mock=${code}`))).json()).toMatchObject({ status: 'error', code })
    })

    it('forces submission errors and never logs request data', async () => {
        const info = vi.spyOn(console, 'info')
        const log = vi.spyOn(console, 'log')
        const error = vi.spyOn(console, 'error')
        await presend(request('presend-sms'))
        await send(request('send-sms'))
        await check(request('check-sms'))
        expect(await (await submit(request('submit/demo?mock=error', { private: 'secret' }))).json()).toMatchObject({ status: 'error' })
        expect(info).not.toHaveBeenCalled()
        expect(log).not.toHaveBeenCalled()
        expect(error).not.toHaveBeenCalled()
    })
})

describe('form client', () => {
    it('passes only the corresponding mock flag and preserves legacy submit flag', async () => {
        window.history.replaceState(null, '', '/?mock=error&mockPresendSms=smstime&mockSendSms=resend&mockCheckSms=codeexpired')
        const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ status: 'ok' })))
        vi.stubGlobal('fetch', fetchMock)
        await formClient.presendSms({ phone: 'phone' })
        await formClient.sendSms({ phone: 'phone' })
        await formClient.checkSms({ phone: 'phone', sms: '123456' })
        await formClient.submit({ formId: 'a/b', fields: { tel: 'phone' } })
        expect(fetchMock.mock.calls.map(call => call[0])).toEqual([
            '/api/forms/presend-sms?mock=smstime', '/api/forms/send-sms?mock=resend',
            '/api/forms/check-sms?mock=codeexpired', '/api/forms/submit/a%2Fb?mock=error'
        ])
        expect(JSON.parse(fetchMock.mock.calls[3][1].body)).toEqual({ tel: 'phone' })
    })

    it('does not forward unsupported flag values or fall back to the legacy flag', async () => {
        window.history.replaceState(null, '', '/?mock=error&mockSubmit=other')
        const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ status: 'ok' })))
        vi.stubGlobal('fetch', fetchMock)
        await formClient.submit({ formId: 'demo', fields: {} })
        expect(fetchMock.mock.calls[0][0]).toBe('/api/forms/submit/demo')
    })

    it('returns a safe error for network, invalid JSON and unsuccessful HTTP responses', async () => {
        const fetchMock = vi.fn().mockRejectedValueOnce(new Error('secret-phone'))
            .mockResolvedValueOnce(new Response('invalid'))
            .mockResolvedValueOnce(new Response(JSON.stringify({ status: 'ok' }), { status: 500 }))
        vi.stubGlobal('fetch', fetchMock)
        for (let i = 0; i < 3; i++) {
            expect(await formClient.sendSms({ phone: 'secret-phone' })).toEqual({ status: 'error', error: 'Что-то пошло не так. Попробуйте ещё раз' })
        }
    })
})