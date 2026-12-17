import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import Accordion from './Accordion'

function expectPanelToBeInert(button: HTMLElement) {
    const panelId = button.getAttribute('aria-controls')
    const panel = panelId ? document.getElementById(panelId) : null

    expect(panel).toBeInTheDocument()
    expect(panel).toHaveAttribute('aria-hidden', 'true')
    expect(panel).toHaveAttribute('inert')
}

describe('Accordion', () => {
    const items = [
        {
            id: 'documents',
            title: 'Документы',
            content: <p>Список документов</p>
        },
        {
            id: 'tariffs',
            title: 'Тарифы',
            content: <p>Условия обслуживания</p>
        }
    ]

    it('открывает заранее выбранный пункт', () => {
        render(
            <Accordion
                items={items}
                defaultOpenId="documents"
            />
        )

        const documentsButton = screen.getByRole('button', { name: 'Документы' })
        const tariffsButton = screen.getByRole('button', { name: 'Тарифы' })

        expect(documentsButton).toHaveAttribute('aria-expanded', 'true')
        expect(tariffsButton).toHaveAttribute('aria-expanded', 'false')
        expect(screen.getByText('Список документов')).toBeVisible()
        expect(screen.getByText('Условия обслуживания')).toBeInTheDocument()
        expectPanelToBeInert(tariffsButton)
    })

    it('открывает выбранный пункт и закрывает предыдущий', () => {
        render(
            <Accordion
                items={items}
                defaultOpenId="documents"
            />
        )

        const documentsButton = screen.getByRole('button', { name: 'Документы' })
        const tariffsButton = screen.getByRole('button', { name: 'Тарифы' })

        fireEvent.click(tariffsButton)

        expect(documentsButton).toHaveAttribute('aria-expanded', 'false')
        expect(tariffsButton).toHaveAttribute('aria-expanded', 'true')
        expect(screen.getByText('Список документов')).toBeInTheDocument()
        expectPanelToBeInert(documentsButton)
        expect(screen.getByText('Условия обслуживания')).toBeVisible()
    })

    it('закрывает выбранный пункт при повторном нажатии', () => {
        render(
            <Accordion
                items={items}
                defaultOpenId="tariffs"
            />
        )

        const tariffsButton = screen.getByRole('button', { name: 'Тарифы' })

        fireEvent.click(tariffsButton)

        expect(tariffsButton).toHaveAttribute('aria-expanded', 'false')
        expect(screen.getByText('Условия обслуживания')).toBeInTheDocument()
        expectPanelToBeInert(tariffsButton)
    })
})
