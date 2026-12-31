import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ReactNode } from 'react'
import type { CookieNoticeContent } from '@/lib/content/types/shared'
import { BitrixIntegrationProvider } from '@/components/ui/SiteLink'
import CookieNotice from './CookieNotice'

vi.mock('next/link', () => ({
    default: ({ children, href }: { children: ReactNode; href: string }) => (
        <a
            href={href}
            data-next-link=""
        >
            {children}
        </a>
    )
}))

beforeEach(() => {
    document.cookie = 'cifra_cookie_consent=; Max-Age=0; Path=/'
})

afterEach(() => {
    document.cookie = 'cifra_cookie_consent=; Max-Age=0; Path=/'
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
})

const content: CookieNoticeContent = {
    title: 'Мы используем cookie-файлы',
    content: {
        beforeLink: 'Подробнее о правилах — ',
        link: {
            label: 'правила использования cookie',
            href: '/site_get_file/cifra_cookies/'
        },
        afterLink: '.'
    },
    button: {
        label: 'Спасибо, понятно'
    }
}

describe('CookieNotice', () => {
    it('показывает текст уведомления, ссылку и кнопку подтверждения', () => {
        render(<CookieNotice content={content} />)

        expect(screen.getByText(content.title)).toBeInTheDocument()

        const link = screen.getByRole('link', { name: content.content.link.label })
        expect(link).toHaveAttribute('href', content.content.link.href)
        expect(screen.getByRole('button', { name: content.button.label })).toBeInTheDocument()
    })

    it('не показывает уведомление, если согласие уже сохранено', () => {
        document.cookie = 'cifra_cookie_consent=Y; Path=/'

        render(<CookieNotice content={content} />)

        expect(screen.queryByText(content.title)).not.toBeInTheDocument()
    })

    it('применяет оформление Private', () => {
        render(<CookieNotice content={content} appearance="private" />)

        const notice = screen.getByText(content.title).closest('[data-appearance]')

        expect(notice).toHaveAttribute('data-appearance', 'private')
    })

    it('в разделе с интеграцией ведёт на правила обычной ссылкой', () => {
        render(
            <BitrixIntegrationProvider>
                <CookieNotice
                    content={content}
                    appearance="private"
                />
            </BitrixIntegrationProvider>
        )

        const link = screen.getByRole('link', { name: content.content.link.label })
        expect(link).toHaveAttribute('href', '/site_get_file/cifra_cookies/')
        expect(link).not.toHaveAttribute('data-next-link')
    })

    it('сохраняет согласие на сервере и скрывает уведомление после подтверждения', async () => {
        const fetchMock = vi.fn().mockResolvedValue({ ok: true })
        vi.stubGlobal('fetch', fetchMock)

        render(<CookieNotice content={content} />)

        fireEvent.click(screen.getByRole('button', { name: content.button.label }))

        await waitFor(() => {
            expect(screen.queryByText(content.title)).not.toBeInTheDocument()
        })

        expect(fetchMock).toHaveBeenCalledWith('/ajax/cookies.php', {
            method: 'POST',
            credentials: 'same-origin'
        })
        expect(document.cookie.split(';').some((cookie) => cookie.trim() === 'cifra_cookie_consent=Y')).toBe(true)
    })

    it('оставляет уведомление видимым и не сохраняет согласие при ошибке запроса', async () => {
        const fetchMock = vi.fn().mockResolvedValue({ ok: false })
        vi.stubGlobal('fetch', fetchMock)
        vi.spyOn(console, 'error').mockImplementation(() => undefined)

        render(<CookieNotice content={content} />)

        fireEvent.click(screen.getByRole('button', { name: content.button.label }))

        await waitFor(() => {
            expect(console.error).toHaveBeenCalled()
        })

        expect(screen.getByText(content.title)).toBeInTheDocument()
        expect(document.cookie).not.toContain('cifra_cookie_consent=Y')
    })

    it('закрывает уведомление крестиком только до перезагрузки', () => {
        const fetchMock = vi.fn()
        vi.stubGlobal('fetch', fetchMock)

        render(<CookieNotice content={content} />)

        fireEvent.click(screen.getByRole('button', { name: 'Закрыть уведомление о Cookie' }))

        expect(screen.queryByText(content.title)).not.toBeInTheDocument()
        expect(fetchMock).not.toHaveBeenCalled()
        expect(document.cookie).not.toContain('cifra_cookie_consent=Y')
    })
})