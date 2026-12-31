import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import PrivateButton from '@/components/ui/private/Button'
import { BitrixIntegrationProvider } from '@/components/ui/SiteLink'
import FormResult from './FormResult'

describe('FormResult', () => {
    it('ведёт ссылки результата на страницы Bitrix со слэшем', () => {
        render(
            <BitrixIntegrationProvider>
                <FormResult
                    kind="success"
                    view={{
                        title: 'Спасибо',
                        links: [{ text: 'Контакты', href: '/contacts' }],
                        actions: [{ label: 'Офисы', href: '/offices-and-atms' }]
                    }}
                    onClose={vi.fn()}
                    onRetry={vi.fn()}
                    Button={PrivateButton}
                />
            </BitrixIntegrationProvider>
        )

        expect(screen.getByRole('link', { name: 'Контакты' })).toHaveAttribute('href', '/contacts/')
        expect(screen.getByRole('link', { name: 'Офисы' })).toHaveAttribute('href', '/offices-and-atms/')
    })
})
