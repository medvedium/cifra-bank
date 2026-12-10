import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { formClient } from '@/lib/forms/client'
import FormFlow from './FormFlow'
import { useFormFlowContext } from './FormFlowContext'

function Fields() {
    const { submitFields } = useFormFlowContext()
    return <button onClick={() => submitFields({ tel: '123' })}>Начать</button>
}

afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
})

describe('таймер повторной отправки СМС', () => {
    it('показывает повтор только после истечения кода и задержки, перезапуская таймеры при успехе', async () => {
        vi.useFakeTimers()
        vi.spyOn(formClient, 'presendSms').mockResolvedValue({ status: 'ok' })
        const send = vi.spyOn(formClient, 'sendSms').mockResolvedValueOnce({ status: 'ok' })
            .mockResolvedValueOnce({ status: 'error', error: 'Ошибка отправки' })
            .mockResolvedValueOnce({ status: 'ok' })
        render(<FormFlow formId="demo" resendDelay={2} codeLifetime={4}><Fields /></FormFlow>)
        await act(async () => { fireEvent.click(screen.getByText('Начать')) })
        expect(screen.getByText('Отправить повторно через 2 с')).toBeTruthy()
        expect(screen.queryByRole('button', { name: 'Отправить код повторно' })).toBeNull()
        act(() => vi.advanceTimersByTime(2000))
        expect(screen.getByRole('button', { name: 'Подтвердить' })).toBeTruthy()
        expect(screen.queryByRole('button', { name: 'Отправить код повторно' })).toBeNull()
        act(() => vi.advanceTimersByTime(2000))
        expect(screen.queryByRole('button', { name: 'Подтвердить' })).toBeNull()
        await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Отправить код повторно' })) })
        expect(screen.getByText('Ошибка отправки')).toBeTruthy()
        expect(screen.getByRole('button', { name: 'Отправить код повторно' })).toBeTruthy()
        await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Отправить код повторно' })) })
        expect(send).toHaveBeenCalledTimes(3)
        expect(screen.getByText('Отправить повторно через 2 с')).toBeTruthy()
        expect(screen.queryByRole('button', { name: 'Отправить код повторно' })).toBeNull()
    })
})