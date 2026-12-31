import { render, screen } from '@testing-library/react'
import type { ComponentPropsWithoutRef } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { BitrixIntegrationProvider } from '@/components/ui/SiteLink'
import FooterPrivate from './FooterPrivate'

vi.mock('next/link', () => ({
    default: (props: ComponentPropsWithoutRef<'a'>) => (
        <a
            data-next-link=""
            {...props}
        />
    )
}))

describe('FooterPrivate', () => {
    it('ведёт на страницы банка обычными ссылками, а на Private — через Next', async () => {
        render(<BitrixIntegrationProvider>{await FooterPrivate()}</BitrixIntegrationProvider>)

        const contacts = screen.getByRole('link', { name: 'Контакты' })
        expect(contacts).toHaveAttribute('href', '/contacts/')
        expect(contacts).not.toHaveAttribute('data-next-link')

        for (const link of screen.getAllByRole('link', { name: 'Политика обработки персональных данных' })) {
            expect(link).toHaveAttribute('href', '/personal-data-policy/')
            expect(link).not.toHaveAttribute('data-next-link')
        }

        expect(screen.getByRole('link', { name: 'Цифра Private Banking — на главную' })).toHaveAttribute(
            'data-next-link'
        )
    })
})
