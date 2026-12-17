import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { getPrivateBankingPage } from '@/lib/content/loader'
import PrivateFaq from './PrivateFaq'

describe('PrivateFaq', () => {
    it('renders the Figma default tab and expanded question with Private appearance', async () => {
        const page = await getPrivateBankingPage()
        const { container } = render(<PrivateFaq content={page.faq} />)

        expect(screen.getByRole('heading', { name: 'Полезно знать' })).toBeInTheDocument()
        const sportTab = screen.getByRole('tab', { name: 'Спорт и красота' })
        expect(sportTab).toHaveAttribute('aria-selected', 'true')
        expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
            'Спорт и красота',
            'Консьерж-сервис',
            'Бизнес-залы',
            'Страхование',
            'Такси',
            'Юридические услуги',
            'Все'
        ])
        const sportPanelId = sportTab.getAttribute('aria-controls')
        const sportPanel = sportPanelId ? document.getElementById(sportPanelId) : null
        expect(sportPanel).toBeInTheDocument()
        const fitmostQuestion = within(sportPanel!).getByRole('button', { name: 'Что такое Фитмост?' })
        expect(fitmostQuestion).toHaveAttribute('aria-expanded', 'true')
        expect(within(sportPanel!).getByRole('button', { name: 'В какой валюте открывается брокерский счет?' })).toHaveAttribute(
            'aria-expanded',
            'false'
        )
        const fitmostPanelId = fitmostQuestion.getAttribute('aria-controls')
        const fitmostPanel = fitmostPanelId ? document.getElementById(fitmostPanelId) : null
        expect(within(fitmostPanel!).getByText(/предоставить фото основного разворота паспорта/)).toBeVisible()
        expect(container.querySelector('[data-appearance="private"]')).toBeInTheDocument()

        const allTab = screen.getByRole('tab', { name: 'Все' })
        fireEvent.click(allTab)

        expect(allTab).toHaveAttribute('aria-selected', 'true')
        const allPanelId = allTab.getAttribute('aria-controls')
        const allPanel = allPanelId ? document.getElementById(allPanelId) : null
        expect(allPanel).toBeInTheDocument()
        const allQuestions = page.faq.items
            .filter((tab) => tab.id !== 'all')
            .flatMap((tab) => tab.items)
        expect(within(allPanel!).getAllByRole('button')).toHaveLength(allQuestions.length)
    })
})