import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import page from '../../../../../content/pages/private/mainpage.json'
import type { PrivateOffersSection } from '@/lib/content/types'
import PrivateOffers from './PrivateOffers'

describe('PrivateOffers', () => {
    it('открывает условия счёта и закрывает их по Escape', () => {
        render(<PrivateOffers content={page.offers as PrivateOffersSection} />)
        const trigger = screen.getByRole('button', { name: 'Подробные условия' })
        trigger.focus()
        fireEvent.click(trigger)
        const dialog = screen.getByRole('dialog', { name: 'Накопительный счёт' })
        expect(within(dialog).getByText(/11,5% годовых/)).toBeInTheDocument()
        expect(within(dialog).getByRole('link', { name: 'Открыть счёт' })).toHaveAttribute('href', '#request')
        expect(document.body.style.overflow).toBe('hidden')
        expect(within(dialog).getByRole('button', { name: 'Закрыть' })).toHaveFocus()
        fireEvent.keyDown(document, { key: 'Escape' })
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
        expect(trigger).toHaveFocus()
        expect(document.body.style.overflow).toBe('')
    })

    it('ведёт от инвестиций к секции заявки', () => {
        render(<PrivateOffers content={page.offers as PrivateOffersSection} />)
        expect(screen.getByRole('link', { name: 'Инвестировать' })).toHaveAttribute('href', '#request')
    })

    it('компенсирует полосу прокрутки и восстанавливает отступ при закрытии', () => {
        const clientWidth = Object.getOwnPropertyDescriptor(document.documentElement, 'clientWidth')
        Object.defineProperty(document.documentElement, 'clientWidth', { configurable: true, value: window.innerWidth - 20 })
        document.body.style.paddingRight = '8px'
        try {
            render(<PrivateOffers content={page.offers as PrivateOffersSection} />)
            fireEvent.click(screen.getByRole('button', { name: 'Подробные условия' }))
            expect(document.body.style.paddingRight).toBe('28px')
            fireEvent.keyDown(document, { key: 'Escape' })
            expect(document.body.style.paddingRight).toBe('8px')
        } finally {
            document.body.style.paddingRight = ''
            if (clientWidth) Object.defineProperty(document.documentElement, 'clientWidth', clientWidth)
            else delete (document.documentElement as unknown as { clientWidth?: number }).clientWidth
        }
    })
})