import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import AccordionTabs from './AccordionTabs'

const items = [
    {
        id: 'personal',
        title: 'Частным клиентам',
        items: [{ id: 'accounts', title: 'Счета', content: <p>Информация о счетах</p> }]
    },
    {
        id: 'business',
        title: 'Бизнесу',
        items: [{ id: 'services', title: 'Сервисы', content: <p>Информация о сервисах</p> }]
    }
]

describe('AccordionTabs', () => {
    it('показывает стрелки только если вкладки переполняют область и прокручиваются', () => {
        render(<AccordionTabs items={items} ariaLabel="Категория клиентов" />)

        const tabList = screen.getByRole('tablist', { name: 'Категория клиентов' })
        const scrollBy = vi.fn()

        Object.defineProperties(tabList, {
            clientWidth: { configurable: true, value: 300 },
            scrollWidth: { configurable: true, value: 800 },
            scrollLeft: { configurable: true, writable: true, value: 0 },
            scrollBy: { configurable: true, value: scrollBy }
        })
        fireEvent.resize(window)

        const rightButton = screen.getByRole('button', { name: 'Прокрутить вкладки вправо' })
        expect(screen.queryByRole('button', { name: 'Прокрутить вкладки влево' })).not.toBeInTheDocument()

        fireEvent.click(rightButton)
        expect(scrollBy).toHaveBeenCalledWith({ left: 225, behavior: 'smooth' })

        tabList.scrollLeft = 100
        fireEvent.scroll(tabList)
        expect(screen.getByRole('button', { name: 'Прокрутить вкладки влево' })).toBeInTheDocument()

        tabList.scrollLeft = 500
        fireEvent.scroll(tabList)
        expect(screen.queryByRole('button', { name: 'Прокрутить вкладки вправо' })).not.toBeInTheDocument()
    })

    it('не показывает стрелки, если вкладки помещаются в область', () => {
        render(<AccordionTabs items={items} ariaLabel="Категория клиентов" />)

        const tabList = screen.getByRole('tablist', { name: 'Категория клиентов' })
        Object.defineProperties(tabList, {
            clientWidth: { configurable: true, value: 800 },
            scrollWidth: { configurable: true, value: 800 }
        })
        fireEvent.resize(window)

        expect(screen.queryByRole('button', { name: 'Прокрутить вкладки влево' })).not.toBeInTheDocument()
        expect(screen.queryByRole('button', { name: 'Прокрутить вкладки вправо' })).not.toBeInTheDocument()
    })

    it('прокручивает сфокусированную крайнюю вкладку из-под стрелки', () => {
        render(<AccordionTabs items={items} ariaLabel="Категория клиентов" />)

        const tabList = screen.getByRole('tablist', { name: 'Категория клиентов' })
        const scrollBy = vi.fn()
        Object.defineProperties(tabList, {
            clientWidth: { configurable: true, value: 300 },
            scrollWidth: { configurable: true, value: 800 },
            scrollLeft: { configurable: true, writable: true, value: 100 },
            scrollBy: { configurable: true, value: scrollBy }
        })
        fireEvent.resize(window)

        const leftControl = screen.getByRole('button', { name: 'Прокрутить вкладки влево' })
        const rightControl = screen.getByRole('button', { name: 'Прокрутить вкладки вправо' })
        const firstTab = screen.getByRole('tab', { name: 'Частным клиентам' })
        const lastTab = screen.getByRole('tab', { name: 'Бизнесу' })
        const createRect = (left: number, right: number) =>
            ({
                x: left,
                y: 0,
                top: 0,
                right,
                bottom: 40,
                left,
                width: right - left,
                height: 40,
                toJSON: () => ({})
            }) as DOMRect

        vi.spyOn(tabList, 'getBoundingClientRect').mockReturnValue(createRect(100, 400))
        vi.spyOn(leftControl, 'getBoundingClientRect').mockReturnValue(createRect(100, 156))
        vi.spyOn(rightControl, 'getBoundingClientRect').mockReturnValue(createRect(344, 400))
        vi.spyOn(firstTab, 'getBoundingClientRect').mockReturnValue(createRect(90, 150))
        vi.spyOn(lastTab, 'getBoundingClientRect').mockReturnValue(createRect(350, 410))

        fireEvent.focus(lastTab)
        expect(scrollBy).toHaveBeenLastCalledWith({ left: 74, behavior: 'smooth' })

        fireEvent.focus(firstTab)
        expect(scrollBy).toHaveBeenLastCalledWith({ left: -74, behavior: 'smooth' })
    })

    it('отображает переданные вкладки и выбирает заданную по умолчанию', () => {
        render(<AccordionTabs items={items} ariaLabel="Категория клиентов" defaultSelectedKey="business" />)

        expect(screen.getByRole('tab', { name: 'Бизнесу' })).toHaveAttribute('aria-selected', 'true')
        const personalTab = screen.getByRole('tab', { name: 'Частным клиентам' })
        expect(personalTab).toHaveAttribute('aria-selected', 'false')
        expect(screen.getByRole('button', { name: 'Сервисы' })).toBeVisible()
        const inactivePanel = screen.getByText('Информация о счетах').closest('[data-inert]')
        expect(inactivePanel).toBeInTheDocument()
        expect(inactivePanel).toHaveAttribute('inert')
    })

    it('сохраняет раскрытый пункт каждой вкладки при переключении', () => {
        render(<AccordionTabs items={items} ariaLabel="Категория клиентов" defaultSelectedKey="personal" />)

        const personalTab = screen.getByRole('tab', { name: 'Частным клиентам' })
        const businessTab = screen.getByRole('tab', { name: 'Бизнесу' })

        fireEvent.click(screen.getByRole('button', { name: 'Счета' }))
        expect(screen.getByRole('button', { name: 'Счета' })).toHaveAttribute('aria-expanded', 'true')

        fireEvent.click(businessTab)
        fireEvent.click(screen.getByRole('button', { name: 'Сервисы' }))
        expect(screen.getByRole('button', { name: 'Сервисы' })).toHaveAttribute('aria-expanded', 'true')

        fireEvent.click(personalTab)
        expect(screen.getByRole('button', { name: 'Счета' })).toHaveAttribute('aria-expanded', 'true')

        fireEvent.click(businessTab)
        expect(screen.getByRole('button', { name: 'Сервисы' })).toHaveAttribute('aria-expanded', 'true')
    })
})