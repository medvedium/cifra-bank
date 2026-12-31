import { render, screen } from '@testing-library/react'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Breadcrumbs from '@/components/ui/Breadcrumbs'
import Button from '@/components/ui/Button'
import PrivateButton from '@/components/ui/private/Button'
import TextLink from '@/components/ui/TextLink'
import SiteLink, { BitrixIntegrationProvider } from './SiteLink'

vi.mock('next/link', () => ({
    default: (props: ComponentPropsWithoutRef<'a'>) => (
        <a
            data-next-link=""
            {...props}
        />
    )
}))

function renderIntegrated(node: ReactNode) {
    return render(<BitrixIntegrationProvider>{node}</BitrixIntegrationProvider>)
}

afterEach(() => {
    document.documentElement.removeAttribute('data-accessibility')
})

describe('SiteLink', () => {
    it('ведёт на страницу Bitrix обычной ссылкой со слэшем', () => {
        renderIntegrated(<SiteLink href="/personal-data-policy">Политика</SiteLink>)

        const link = screen.getByRole('link', { name: 'Политика' })
        expect(link).toHaveAttribute('href', '/personal-data-policy/')
        expect(link).not.toHaveAttribute('data-next-link')
    })

    it.each(['/private-banking', '/partners/avto', '#request', 'https://job.cifra-bank.ru/'])(
        'оставляет Next Link для %s',
        (href) => {
            renderIntegrated(<SiteLink href={href}>Ссылка</SiteLink>)

            expect(screen.getByRole('link', { name: 'Ссылка' })).toHaveAttribute('data-next-link')
        }
    )

    it('вне раздела с интеграцией сохраняет прежнюю навигацию', () => {
        render(<SiteLink href="/deposits">Вклады</SiteLink>)

        const link = screen.getByRole('link', { name: 'Вклады' })
        expect(link).toHaveAttribute('data-next-link')
        expect(link).toHaveAttribute('href', '/deposits')
    })

    it('сохраняет классы и не добавляет inline-стили в режиме для слабовидящих', () => {
        document.documentElement.setAttribute('data-accessibility', 'on')
        renderIntegrated(
            <SiteLink
                href="/contacts"
                className="link"
            >
                Контакты
            </SiteLink>
        )

        const link = screen.getByRole('link', { name: 'Контакты' })
        expect(link).toHaveClass('link')
        expect(link).not.toHaveAttribute('style')
    })

    it('применяется в общих компонентах ссылок и кнопок', () => {
        renderIntegrated(
            <>
                <TextLink href="/news">Новости</TextLink>
                <Button href="/deposits">Вклады</Button>
                <PrivateButton href="/private-deposits">Вклады Private</PrivateButton>
                <Breadcrumbs items={[{ label: 'Банк', href: '/information' }, { label: 'Текущая' }]} />
            </>
        )

        const expected: [string, string][] = [
            ['Новости', '/news/'],
            ['Вклады', '/deposits/'],
            ['Вклады Private', '/private-deposits/'],
            ['Банк', '/information/'],
            ['Назад', '/information/']
        ]
        for (const [name, href] of expected) {
            const link = screen.getByRole('link', { name })
            expect(link).toHaveAttribute('href', href)
            expect(link).not.toHaveAttribute('data-next-link')
        }
    })
})
