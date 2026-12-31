import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import contentJson from '../../../content/forms/private-request.json'
import { formClient } from '@/lib/forms/client'
import type { FormContent } from '@/lib/forms/types'
import { privateRequestSchema } from '@/lib/forms/schemas/private-request'
import { submitForm } from '@/lib/forms/mockSms'
import type { FormAdditionalStepProps } from '@/components/forms/kit'
import { BitrixIntegrationProvider } from '@/components/ui/SiteLink'
import Form from './Form'

const content = contentJson as FormContent

function fillValidForm(form: HTMLFormElement) {
    const change = (name: string, value: string, event: 'change' | 'input' = 'change') => {
        const input = form.querySelector<HTMLInputElement>(`[name="${name}"]`)
        if (!input) throw new Error(`Missing input: ${name}`)
        fireEvent[event](input, { target: { value } })
    }

    change('firstname', 'Иван')
    change('tel', '+7 (999) 123-45-67', 'input')
    change('email', 'ivan@example.com')

    const privacy = form.querySelector<HTMLInputElement>('[name="privacy"]')
    if (!privacy) throw new Error('Missing privacy consent')
    if (!privacy.checked) fireEvent.click(privacy)
}

function AdditionalStep({ onSubmit, Button }: FormAdditionalStepProps) {
    const [value, setValue] = useState('')

    return (
        <div>
            <label>
                Дополнительные данные
                <input value={value} onChange={(event) => setValue(event.target.value)} />
            </label>
            <Button type="button" onClick={() => onSubmit({ details: value })}>
                Завершить
            </Button>
        </div>
    )
}

beforeEach(() => {
    vi.spyOn(formClient, 'openSession').mockResolvedValue({ status: 'ok' })
})

afterEach(async () => {
    vi.restoreAllMocks()
    vi.useRealTimers()
    await Promise.resolve()
})

describe('Form', () => {
    it('открывает сессию формы и ведёт согласия на страницы Bitrix со слэшем', () => {
        render(
            <BitrixIntegrationProvider>
                <Form
                    formId="private-request"
                    propsForm={content}
                />
            </BitrixIntegrationProvider>
        )

        expect(formClient.openSession).toHaveBeenCalled()
        expect(screen.getByRole('link', { name: 'политику конфиденциальности' })).toHaveAttribute(
            'href',
            '/personal-data-policy/'
        )
    })

    it('показывает сообщение об обязательном email раньше ошибки формата', () => {
        const result = privateRequestSchema.safeParse({
            firstname: 'Иван',
            tel: '+7 (999) 123-45-67',
            email: '',
            privacy: true,
            marketing: true
        })

        expect(result.success).toBe(false)
        if (!result.success) expect(result.error.issues[0]?.message).toBe('Введите e-mail')
    })
    it('берёт типы и начальные значения из контента и изолирует экземпляры одного formId', async () => {
        const now = Date.now()
        const presend = vi.spyOn(formClient, 'presendSms').mockResolvedValue({
            status: 'ok',
            resendAt: now + 60_000,
            expiresAt: now + 120_000,
            maxAttempts: 3
        })
        const { container } = render(
            <>
                <Form formId="private-request" propsForm={content} />
                <Form formId="private-request" propsForm={content} />
            </>
        )
        const forms = container.querySelectorAll('form')

        expect(forms).toHaveLength(2)
        expect(forms[0].querySelector('[name="tel"]')).toHaveAttribute('type', 'tel')
        expect(forms[0].querySelector('[name="email"]')).toHaveAttribute('type', 'email')
        expect(forms[0].querySelector<HTMLInputElement>('[name="privacy"]')).not.toBeChecked()
        expect(forms[0].querySelector<HTMLInputElement>('[name="marketing"]')).toBeChecked()

        fillValidForm(forms[0])
        fillValidForm(forms[1])
        await act(async () => {
            fireEvent.submit(forms[0])
        })

        await waitFor(() => expect(screen.getAllByRole('dialog')).toHaveLength(1))
        expect(presend).toHaveBeenCalledTimes(1)
        expect(container.querySelectorAll('form')).toHaveLength(2)
        expect(forms[0]).toHaveAttribute('aria-hidden', 'true')
    })

    it('отображает маску телефона в поле и ставит курсор перед первым вводимым символом', async () => {
        const presend = vi.spyOn(formClient, 'presendSms')
        render(<Form formId="private-request" propsForm={content} />)
        const phone = screen.getByLabelText<HTMLInputElement>(content.fields.find((field) => field.name === 'tel')?.label ?? '')

        expect(phone).toHaveValue('')
        expect(phone).toHaveAttribute('placeholder', content.fields.find((field) => field.name === 'tel')?.label)
        await act(async () => {
            phone.focus()
            await Promise.resolve()
        })
        expect(phone).toHaveValue('+7 (___) ___-__-__')
        expect(phone).not.toHaveAttribute('data-focus-placeholder')
        expect(phone.selectionStart).toBe(4)
        expect(phone.selectionEnd).toBe(4)
        expect(phone).toHaveFocus()
        fireEvent.blur(phone)
        expect(phone).toHaveValue('')

        const form = phone.closest('form')
        const privacy = form?.querySelector<HTMLInputElement>('[name="privacy"]')
        if (!form || !privacy) throw new Error('Missing form controls')
        fireEvent.change(screen.getByLabelText('Ваше имя'), { target: { value: 'Иван' } })
        fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ivan@example.com' } })
        fireEvent.click(privacy)
        fireEvent.submit(form)

        await waitFor(() => expect(phone).toHaveAttribute('aria-invalid', 'true'))
        expect(presend).not.toHaveBeenCalled()
    })

    it('блокирует код после числа попыток с сервера и повторяет таймер после успешной отправки', async () => {
        vi.useFakeTimers()
        const now = Date.now()
        vi.spyOn(formClient, 'presendSms').mockResolvedValue({
            status: 'ok',
            resendAt: now + 5_000,
            expiresAt: now + 30_000,
            maxAttempts: 2
        })
        vi.spyOn(formClient, 'checkSms').mockResolvedValue({
            status: 'error',
            code: 'codewrong',
            error: 'Неверный код',
            attempts: 2,
            maxAttempts: 2
        })
        const sendSms = vi.spyOn(formClient, 'sendSms').mockImplementation(async () => ({
            status: 'ok',
            resendAt: Date.now() + 5_000,
            expiresAt: Date.now() + 30_000,
            maxAttempts: 2
        }))
        const { container } = render(<Form formId="private-request" propsForm={content} />)
        const form = container.querySelector('form')
        if (!form) throw new Error('Missing form')
        fillValidForm(form)

        await act(async () => {
            fireEvent.submit(form)
            await Promise.resolve()
        })
        expect(screen.getByRole('button', { name: content.sms?.confirm })).toBeInTheDocument()

        fireEvent.change(screen.getByLabelText(content.sms?.codeLabel ?? ''), { target: { value: '000000' } })
        await act(async () => {
            fireEvent.click(screen.getByRole('button', { name: content.sms?.confirm }))
            await Promise.resolve()
        })
        expect(screen.getByRole('alert')).toHaveTextContent('Неверный код')
        expect(screen.queryByRole('button', { name: content.sms?.confirm })).not.toBeInTheDocument()
        expect(screen.queryByRole('button', { name: content.sms?.resend })).not.toBeInTheDocument()

        act(() => vi.advanceTimersByTime(5_000))
        expect(screen.getByRole('button', { name: content.sms?.resend })).toBeInTheDocument()
        await act(async () => {
            fireEvent.click(screen.getByRole('button', { name: content.sms?.resend }))
            await Promise.resolve()
        })
        expect(sendSms).toHaveBeenCalledTimes(1)
        expect(screen.getByRole('button', { name: content.sms?.confirm })).toBeInTheDocument()
        expect(screen.queryByRole('button', { name: content.sms?.resend })).not.toBeInTheDocument()
        expect(screen.getByText(new RegExp(content.sms?.resendWait ?? ''))).toBeInTheDocument()
    })

    it('блокирует подтверждение после истечения кода, но ждёт задержку перед повтором', async () => {
        vi.useFakeTimers()
        const now = Date.now()
        vi.spyOn(formClient, 'presendSms').mockResolvedValue({
            status: 'ok',
            resendAt: now + 5_000,
            expiresAt: now + 1_000,
            maxAttempts: 3
        })
        const { container } = render(<Form formId="private-request" propsForm={content} />)
        const form = container.querySelector('form')
        if (!form) throw new Error('Missing form')
        fillValidForm(form)
        await act(async () => {
            fireEvent.submit(form)
            await Promise.resolve()
        })
        expect(screen.getByRole('button', { name: content.sms?.confirm })).toBeInTheDocument()

        act(() => vi.advanceTimersByTime(1_000))
        expect(screen.queryByRole('button', { name: content.sms?.confirm })).not.toBeInTheDocument()
        expect(screen.queryByRole('button', { name: content.sms?.resend })).not.toBeInTheDocument()
        act(() => vi.advanceTimersByTime(4_000))
        expect(screen.getByRole('button', { name: content.sms?.resend })).toBeInTheDocument()
    })

    it('валидирует новый номер и выводит ошибку неудачной отправки', async () => {
        const now = Date.now()
        vi.spyOn(formClient, 'presendSms').mockResolvedValue({
            status: 'ok',
            resendAt: now + 60_000,
            expiresAt: now + 120_000,
            maxAttempts: 3
        })
        const sendSms = vi.spyOn(formClient, 'sendSms').mockResolvedValue({
            status: 'error',
            code: 'resend',
            error: 'Подождите перед повторной отправкой'
        })
        const { container } = render(<Form formId="private-request" propsForm={content} />)
        const form = container.querySelector('form')
        if (!form) throw new Error('Missing form')
        fillValidForm(form)
        await act(async () => {
            fireEvent.submit(form)
            await Promise.resolve()
        })
        fireEvent.click(screen.getByRole('button', { name: content.sms?.changeNumber }))
        const phone = screen.getByLabelText(content.sms?.newPhoneLabel ?? '')
        expect(phone).toHaveValue('+7 (999) 123-45-67')
        fireEvent.input(phone, { target: { value: '' } })
        fireEvent.click(screen.getByRole('button', { name: content.sms?.change }))
        await waitFor(() => expect(phone).toHaveAttribute('aria-invalid', 'true'))
        expect(sendSms).not.toHaveBeenCalled()

        fireEvent.input(phone, { target: { value: '+7 (999) 555-12-34' } })
        await act(async () => {
            fireEvent.click(screen.getByRole('button', { name: content.sms?.change }))
            await Promise.resolve()
        })
        expect(screen.getByRole('alert')).toHaveTextContent('Подождите перед повторной отправкой')
        expect(sendSms).toHaveBeenCalledTimes(1)
        expect(sendSms.mock.calls[0][0].phone).toBe('+7 (999) 555-12-34')
    })

    it('восстанавливает интерфейс после сетевого исключения при предварительной проверке', async () => {
        vi.spyOn(formClient, 'presendSms').mockRejectedValue(new Error('network failure'))
        const { container } = render(<Form formId="private-request" propsForm={content} />)
        const form = container.querySelector('form')
        if (!form) throw new Error('Missing form')
        fillValidForm(form)
        await act(async () => {
            fireEvent.submit(form)
            await Promise.resolve()
        })

        expect(screen.getByRole('alert')).toHaveTextContent('Не удалось отправить код')
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
        expect(form).not.toHaveAttribute('aria-busy', 'true')
    })

    it('показывает дополнительный этап после успешной SMS-проверки и объединяет данные заявки', async () => {
        const now = Date.now()
        vi.spyOn(formClient, 'presendSms').mockResolvedValue({
            status: 'ok',
            resendAt: now + 60_000,
            expiresAt: now + 120_000,
            maxAttempts: 3
        })
        vi.spyOn(formClient, 'checkSms').mockResolvedValue({ status: 'ok' })
        const submit = vi.spyOn(formClient, 'submit').mockResolvedValue({ status: 'ok' })
        const { container } = render(
            <Form formId="private-request" propsForm={content} AdditionalStep={AdditionalStep} />
        )
        const form = container.querySelector('form')
        if (!form) throw new Error('Missing form')
        fillValidForm(form)
        await act(async () => {
            fireEvent.submit(form)
            await Promise.resolve()
        })
        fireEvent.change(screen.getByLabelText(content.sms?.codeLabel ?? ''), { target: { value: '123456' } })
        await act(async () => {
            fireEvent.click(screen.getByRole('button', { name: content.sms?.confirm }))
            await Promise.resolve()
        })

        fireEvent.change(screen.getByLabelText('Дополнительные данные'), { target: { value: 'сведения' } })
        await act(async () => {
            fireEvent.click(screen.getByRole('button', { name: 'Завершить' }))
            await Promise.resolve()
        })
        await waitFor(() => expect(submit).toHaveBeenCalledTimes(1))
        expect(submit.mock.calls[0][0].code).toBe('123456')
        expect(submit.mock.calls[0][0].fields).toMatchObject({
            firstname: 'Иван',
            email: 'ivan@example.com',
            privacy: true,
            marketing: true,
            details: 'сведения'
        })
    })

    it('берёт домашнюю ссылку из контента и закрывает результат перед переходом', async () => {
        vi.spyOn(window, 'scrollY', 'get').mockReturnValue(320)
        const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
        const now = Date.now()
        vi.spyOn(formClient, 'presendSms').mockResolvedValue({
            status: 'ok',
            resendAt: now + 60_000,
            expiresAt: now + 120_000,
            maxAttempts: 3
        })
        vi.spyOn(formClient, 'checkSms').mockResolvedValue({ status: 'ok' })
        vi.spyOn(formClient, 'submit').mockImplementation(async () => submitForm())
        const { container } = render(<Form formId="private-request" propsForm={content} />)
        const form = container.querySelector('form')
        if (!form) throw new Error('Missing form')
        fillValidForm(form)

        await act(async () => {
            fireEvent.submit(form)
            await Promise.resolve()
        })
        fireEvent.change(screen.getByLabelText(content.sms?.codeLabel ?? ''), { target: { value: '123456' } })
        await act(async () => {
            fireEvent.click(screen.getByRole('button', { name: content.sms?.confirm }))
            await Promise.resolve()
        })

        const homeLink = await screen.findByRole('link', { name: 'На главную' })
        expect(homeLink).toHaveAttribute('href', '/private-banking')
        expect(document.body.style.overflow).toBe('hidden')
        expect(document.body.style.position).toBe('fixed')
        expect(document.body.style.top).toBe('-320px')

        const preventNavigation = (event: MouseEvent) => {
            if (event.target === homeLink) event.preventDefault()
        }
        document.addEventListener('click', preventNavigation, true)
        try {
            fireEvent.click(homeLink)
        } finally {
            document.removeEventListener('click', preventNavigation, true)
        }

        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
        await waitFor(() => expect(document.body.style.overflow).toBe(''))
        expect(document.body.style.position).toBe('')
        expect(scrollTo).toHaveBeenCalledWith(0, 320)
    })

    it('сохраняет прокрутку страницы при переходе к вводу кода из СМС', async () => {
        const pageScrollY = 640
        vi.spyOn(window, 'scrollY', 'get').mockImplementation(() => (
            document.body.style.position === 'fixed' ? 0 : pageScrollY
        ))
        vi.spyOn(window, 'scrollTo').mockImplementation(() => {
            // Плавная прокрутка не успевает вернуть позицию до следующей модалки.
        })
        const now = Date.now()
        vi.spyOn(formClient, 'presendSms').mockResolvedValue({
            status: 'ok',
            resendAt: now + 60_000,
            expiresAt: now + 120_000,
            maxAttempts: 3
        })
        const { container } = render(<Form formId="private-request" propsForm={content} />)
        const form = container.querySelector('form')
        if (!form) throw new Error('Missing form')
        fillValidForm(form)

        await act(async () => {
            fireEvent.submit(form)
            await Promise.resolve()
        })

        expect(await screen.findByRole('heading', { name: content.sms?.title })).toBeInTheDocument()
        expect(document.body.style.position).toBe('fixed')
        expect(document.body.style.top).toBe('-640px')

        fireEvent.click(screen.getByRole('button', { name: content.sms?.changeNumber }))
        expect(await screen.findByRole('heading', { name: content.sms?.changeTitle })).toBeInTheDocument()
        expect(document.body.style.top).toBe('-640px')
    })
})