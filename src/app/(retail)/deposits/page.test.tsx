import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import DepositsPage from './page'

describe('DepositsPage', () => {
    it('shows all FAQ entries by default and switches to a category', async () => {
        render(await DepositsPage())

        const allTab = screen.getByRole('tab', { name: 'Все' })
        expect(allTab).toHaveAttribute('aria-selected', 'true')
        expect(screen.getByRole('heading', { name: 'Полезно знать' })).toBeInTheDocument()
        const allPanel = document.getElementById(allTab.getAttribute('aria-controls') ?? '')
        expect(allPanel).toBeInTheDocument()
        expect(within(allPanel!).getAllByRole('button')).toHaveLength(16)
        expect(
            within(allPanel!).getByRole('button', { name: 'Что такое вклад и чем он отличается от депозита?' })
        ).toBeVisible()

        const taxesTab = screen.getByRole('tab', { name: 'Налоги на вклады' })
        fireEvent.click(taxesTab)

        expect(taxesTab).toHaveAttribute('aria-selected', 'true')
        const taxesPanel = document.getElementById(taxesTab.getAttribute('aria-controls') ?? '')
        expect(taxesPanel).toBeInTheDocument()
        const taxQuestion = within(taxesPanel!).getByRole('button', {
            name: 'Нужно ли платить налог на доход по вкладу и как он рассчитывается?'
        })
        fireEvent.click(taxQuestion)

        expect(
            within(taxesPanel!).getByText(/Для доходов 2025 года необлагаемый лимит составляет 210 000 рублей/)
        ).toBeVisible()
    })
})