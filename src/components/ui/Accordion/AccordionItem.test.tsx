import { describe, expect, it, vi } from 'vitest'
import AccordionItem from '@/components/ui/Accordion/AccordionItem'
import { fireEvent, render, screen } from '@testing-library/react'

describe('AccordionItem', () => {
    it('показывает шеврон внутри кликабельного заголовка', () => {
        render(
            <AccordionItem title="Документы">
                <p>Список документов</p>
            </AccordionItem>
        )

        const button = screen.getByRole('button', { name: 'Документы' })
        const chevron = button.querySelector('svg')

        expect(chevron).toBeInTheDocument()
        fireEvent.click(chevron!)
        expect(button).toHaveAttribute('aria-expanded', 'true')
    })

    it('открывает панель при нажатии на заголовок', () => {
        render(
            <AccordionItem title="Документы">
                <p>Список документов</p>
            </AccordionItem>
        )

        const button = screen.getByRole('button', { name: 'Документы' })
        expect(button).toHaveAttribute('aria-expanded', 'false')
        fireEvent.click(button)
        expect(button).toHaveAttribute('aria-expanded', 'true')
        expect(screen.getByText('Список документов')).toBeVisible()
    })

    it('закрывает панель при повторном нажатии на заголовок', () => {
        render(
            <AccordionItem title="Документы">
                <p>Список документов</p>
            </AccordionItem>
        )

        const button = screen.getByRole('button', { name: 'Документы' })
        const content = screen.getByText('Список документов')

        fireEvent.click(button)
        expect(button).toHaveAttribute('aria-expanded', 'true')
        expect(content).toBeVisible()

        fireEvent.click(button)
        expect(button).toHaveAttribute('aria-expanded', 'false')
        const panel = document.getElementById(button.getAttribute('aria-controls') ?? '')
        expect(panel).toHaveAttribute('aria-hidden', 'true')
        expect(panel).toHaveAttribute('inert')
        expect(panel).not.toHaveAttribute('hidden')
    })

    it('связывает кнопку с панелью через aria-controls', () => {
        render(
            <AccordionItem title="Документы">
                <p>Список документов</p>
            </AccordionItem>
        )

        const button = screen.getByRole('button', { name: 'Документы' })
        const panelId = button.getAttribute('aria-controls')
        const panel = document.getElementById(panelId ?? '')

        expect(panelId).toBeTruthy()
        expect(panel).toBeInTheDocument()
        expect(panel).toHaveAttribute('id', panelId)
    })

    it('не открывает отключенный пункт', () => {
        render(
            <AccordionItem
                title="Документы"
                disabled
            >
                <p>Список документов</p>
            </AccordionItem>
        )

        const button = screen.getByRole('button', { name: 'Документы' })

        expect(button).toBeDisabled()
        fireEvent.click(button)
        expect(button).toHaveAttribute('aria-expanded', 'false')
        const panel = document.getElementById(button.getAttribute('aria-controls') ?? '')
        expect(panel).toHaveAttribute('aria-hidden', 'true')
        expect(panel).toHaveAttribute('inert')
    })

    it('сообщает родителю об открытии в контролируемом режиме', () => {
        const onOpenChange = vi.fn()

        render(
            <AccordionItem
                title="Документы"
                open={false}
                onOpenChange={onOpenChange}
            >
                <p>Список документов</p>
            </AccordionItem>
        )

        const button = screen.getByRole('button', { name: 'Документы' })

        fireEvent.click(button)

        expect(onOpenChange).toHaveBeenCalledWith(true)
        expect(button).toHaveAttribute('aria-expanded', 'false')
        const panel = document.getElementById(button.getAttribute('aria-controls') ?? '')
        expect(panel).toHaveAttribute('aria-hidden', 'true')
        expect(panel).toHaveAttribute('inert')
    })

    it('отображает состояние, переданное через open', () => {
        const onOpenChange = vi.fn()
        const { rerender } = render(
            <AccordionItem
                title="Документы"
                open={false}
                onOpenChange={onOpenChange}
            >
                <p>Список документов</p>
            </AccordionItem>
        )

        const button = screen.getByRole('button', { name: 'Документы' })

        expect(button).toHaveAttribute('aria-expanded', 'false')
        const panel = document.getElementById(button.getAttribute('aria-controls') ?? '')
        expect(panel).toHaveAttribute('aria-hidden', 'true')
        expect(panel).toHaveAttribute('inert')

        rerender(
            <AccordionItem
                title="Документы"
                open
                onOpenChange={onOpenChange}
            >
                <p>Список документов</p>
            </AccordionItem>
        )

        expect(button).toHaveAttribute('aria-expanded', 'true')
        expect(screen.getByText('Список документов')).toBeVisible()
    })

    it('не вызывает onOpenChange для отключённого пункта', () => {
        const onOpenChange = vi.fn()

        render(
            <AccordionItem
                title="Документы"
                disabled
                open={false}
                onOpenChange={onOpenChange}
            >
                <p>Список документов</p>
            </AccordionItem>
        )

        const button = screen.getByRole('button', { name: 'Документы' })

        fireEvent.click(button)

        expect(button).toBeDisabled()
        expect(onOpenChange).not.toHaveBeenCalled()
        expect(button).toHaveAttribute('aria-expanded', 'false')
    })

    it('сообщает родителю о закрытии контролируемого пункта', () => {
        const onOpenChange = vi.fn()
        const { rerender } = render(
            <AccordionItem
                title="Документы"
                open
                onOpenChange={onOpenChange}
            >
                <p>Список документов</p>
            </AccordionItem>
        )

        const button = screen.getByRole('button', { name: 'Документы' })
        const content = screen.getByText('Список документов')

        expect(button).toHaveAttribute('aria-expanded', 'true')
        expect(content).toBeVisible()

        fireEvent.click(button)

        expect(onOpenChange).toHaveBeenCalledWith(false)
        expect(button).toHaveAttribute('aria-expanded', 'true')
        expect(content).toBeVisible()

        rerender(
            <AccordionItem
                title="Документы"
                open={false}
                onOpenChange={onOpenChange}
            >
                <p>Список документов</p>
            </AccordionItem>
        )

        expect(button).toHaveAttribute('aria-expanded', 'false')
        const panel = document.getElementById(button.getAttribute('aria-controls') ?? '')
        expect(panel).toHaveAttribute('aria-hidden', 'true')
        expect(panel).toHaveAttribute('inert')
        expect(panel).not.toHaveAttribute('hidden')
    })
})
