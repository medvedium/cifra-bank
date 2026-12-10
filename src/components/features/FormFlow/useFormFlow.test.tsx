import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { FormClient } from '@/lib/forms/types'
import { useFormFlow } from './useFormFlow'

function client(): FormClient {
    return {
        presendSms: vi.fn().mockResolvedValue({ status: 'ok' }),
        sendSms: vi.fn().mockResolvedValue({ status: 'ok' }),
        checkSms: vi.fn().mockResolvedValue({ status: 'ok' }),
        submit: vi.fn().mockResolvedValue({ status: 'ok' })
    }
}

describe('useFormFlow', () => {
    it('проверяет и отправляет СМС, затем отправляет заявку', async () => {
        const api = client()
        const { result } = renderHook(() => useFormFlow({ formId: 'demo', client: api }))
        await act(() => result.current.submitFields({ tel: '123' }))
        expect(api.presendSms).toHaveBeenCalledWith({ phone: '123' })
        expect(api.sendSms).toHaveBeenCalledWith({ phone: '123' })
        expect(result.current.step).toBe('sms')
        act(() => result.current.setSms('123456'))
        await act(() => result.current.confirmSms())
        expect(api.submit).toHaveBeenCalledWith({ formId: 'demo', fields: { tel: '123' } })
        expect(result.current.result).toBe('success')
    })

    it('поддерживает дополнительный шаг после подтверждения', async () => {
        const api = client()
        const { result } = renderHook(() => useFormFlow({ formId: 'demo', client: api, hasAdditionalStep: true }))
        await act(() => result.current.submitFields({ tel: '123' }))
        act(() => result.current.setSms('123456'))
        await act(() => result.current.confirmSms())
        expect(result.current.step).toBe('additional')
        expect(api.submit).not.toHaveBeenCalled()
        await act(() => result.current.submitAdditional({ comment: 'тест', tel: '456' }))
        expect(api.submit).toHaveBeenCalledWith({ formId: 'demo', fields: { tel: '123', comment: 'тест' } })
    })

    it('останавливается при ошибке предварительной проверки', async () => {
        const api = client()
        vi.mocked(api.presendSms).mockResolvedValue({ status: 'error', error: 'Ошибка' })
        const { result } = renderHook(() => useFormFlow({ formId: 'demo', client: api }))
        await act(() => result.current.submitFields({ tel: '123' }))
        expect(result.current.flowError).toBe('Ошибка')
        expect(api.sendSms).not.toHaveBeenCalled()
        expect(result.current.step).toBe('fields')
    })

    it('отклоняет неверный формат кода и показывает ошибку проверки', async () => {
        const api = client()
        vi.mocked(api.checkSms).mockResolvedValue({ status: 'error', error: 'Код просрочен' })
        const { result } = renderHook(() => useFormFlow({ formId: 'demo', client: api }))
        await act(() => result.current.submitFields({ tel: '123' }))
        act(() => result.current.setSms('abcdef'))
        await act(() => result.current.confirmSms())
        expect(api.checkSms).not.toHaveBeenCalled()
        act(() => result.current.setSms('123456'))
        await act(() => result.current.confirmSms())
        expect(result.current.smsError).toBe('Код просрочен')
        expect(api.submit).not.toHaveBeenCalled()
    })

    it('игнорирует ответ после сброса и не допускает параллельных отправок', async () => {
        const api = client()
        let resolve!: (value: { status: 'ok' }) => void
        vi.mocked(api.presendSms).mockReturnValue(new Promise((done) => { resolve = done }))
        const { result } = renderHook(() => useFormFlow({ formId: 'demo', client: api }))
        let request!: Promise<void>
        act(() => { request = result.current.submitFields({ tel: '123' }); void result.current.submitFields({ tel: '123' }) })
        expect(api.presendSms).toHaveBeenCalledTimes(1)
        act(() => result.current.reset())
        await act(async () => { resolve({ status: 'ok' }); await request })
        expect(api.sendSms).not.toHaveBeenCalled()
        expect(result.current.step).toBe('fields')
    })

    it('позволяет сценарий без СМС', async () => {
        const api = client()
        const { result } = renderHook(() => useFormFlow({ formId: 'demo', client: api, smsRequired: false }))
        await act(() => result.current.submitFields({ tel: '123' }))
        expect(api.sendSms).not.toHaveBeenCalled()
        expect(result.current.result).toBe('success')
    })

    it('повторно проверяет и отправляет код только по истечении задержки', async () => {
        vi.useFakeTimers()
        try {
            const api = client()
            const { result } = renderHook(() => useFormFlow({ formId: 'demo', client: api, resendDelay: 2, codeLifetime: 1 }))
            await act(() => result.current.submitFields({ tel: '123' }))
            await act(() => result.current.resendSms())
            expect(api.sendSms).toHaveBeenCalledTimes(1)
            act(() => vi.advanceTimersByTime(2000))
            await act(() => result.current.resendSms())
            expect(api.presendSms).toHaveBeenCalledTimes(2)
            expect(api.sendSms).toHaveBeenCalledTimes(2)
        } finally {
            vi.useRealTimers()
        }
    })

    it('показывает сетевую ошибку и позволяет повторить запрос', async () => {
        const api = client()
        vi.mocked(api.sendSms).mockRejectedValueOnce(new Error('offline'))
        const { result } = renderHook(() => useFormFlow({ formId: 'demo', client: api }))
        await act(() => result.current.submitFields({ tel: '123' }))
        expect(result.current.flowError).toContain('Ошибка сети')
        expect(result.current.isPending).toBe(false)
        await act(() => result.current.submitFields({ tel: '123' }))
        expect(result.current.step).toBe('sms')
    })

    it('блокирует подтверждение после заданного числа неверных кодов и ждёт задержку повтора', async () => {
        vi.useFakeTimers()
        try {
            const api = client()
            vi.mocked(api.checkSms).mockResolvedValue({ status: 'error', code: 'codewrong' })
            const { result } = renderHook(() => useFormFlow({ formId: 'demo', client: api, maxAttempts: 2, resendDelay: 3 }))
            await act(() => result.current.submitFields({ tel: '123' }))
            act(() => result.current.setSms('111111'))
            await act(() => result.current.confirmSms())
            expect(result.current.codeBlocked).toBe(false)
            await act(() => result.current.confirmSms())
            expect(result.current.codeBlocked).toBe(true)
            await act(() => result.current.confirmSms())
            await act(() => result.current.resendSms())
            expect(api.checkSms).toHaveBeenCalledTimes(2)
            expect(api.sendSms).toHaveBeenCalledTimes(1)
            act(() => vi.advanceTimersByTime(3000))
            await act(() => result.current.resendSms())
            expect(result.current.codeBlocked).toBe(false)
            expect(result.current.sms).toBe('')
        } finally {
            vi.useRealTimers()
        }
    })

    it.each(['noattempts', 'codeexpired'])('блокирует код по ответу сервера %s', async (code) => {
        const api = client()
        vi.mocked(api.checkSms).mockResolvedValue({ status: 'error', code })
        const { result } = renderHook(() => useFormFlow({ formId: 'demo', client: api }))
        await act(() => result.current.submitFields({ tel: '123' }))
        act(() => result.current.setSms('111111'))
        await act(() => result.current.confirmSms())
        expect(result.current.codeBlocked).toBe(true)
    })
})