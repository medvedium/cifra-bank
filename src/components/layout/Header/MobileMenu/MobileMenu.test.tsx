import type { ReactNode } from 'react'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { usePathname } from 'next/navigation'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import MobileMenu from './MobileMenu'

vi.mock('next/navigation', () => ({
    usePathname: vi.fn()
}))

vi.mock('next/link', () => ({
    default: ({
        children,
        href,
        className,
        'aria-current': ariaCurrent,
        onClick
    }: {
        children: ReactNode
        href: string
        className?: string
        'aria-current'?: 'page'
        onClick?: () => void
    }) => (
        <a
            href={href}
            className={className}
            aria-current={ariaCurrent}
            onClick={onClick}
        >
            {children}
        </a>
    )
}))

const scrollToDescriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollTo')

beforeEach(() => {
    Object.defineProperty(HTMLElement.prototype, 'scrollTo', {
        configurable: true,
        value: vi.fn()
    })
})

afterEach(() => {
    if (scrollToDescriptor) {
        Object.defineProperty(HTMLElement.prototype, 'scrollTo', scrollToDescriptor)
    } else {
        Reflect.deleteProperty(HTMLElement.prototype, 'scrollTo')
    }
})

const audienceItems = [
    { id: 'retail', label: 'Частным лицам', href: '/' },
    { id: 'corporate', label: 'Юридическим лицам', href: '/corporate' }
]

function renderMenu(audience: string) {
    vi.mocked(usePathname).mockReturnValue('/')

    render(
        <MobileMenu
            audience={audience}
            audienceItems={audienceItems}
            menus={{ retail: [], corporate: [] }}
            actions={{}}
            search={{
                action: '/search',
                placeholder: 'Поиск',
                mobilePlaceholder: 'Поиск',
                toggleLabel: 'Поиск',
                submitLabel: 'Искать',
                clearLabel: 'Очистить'
            }}
        />
    )

    fireEvent.click(screen.getByRole('button', { name: 'Открыть меню' }))

    return within(screen.getByRole('navigation', { name: 'Тип клиента' }))
}

describe('MobileMenu audience navigation', () => {
    it.each([
        ['retail', 'Частным лицам', 'Юридическим лицам'],
        ['corporate', 'Юридическим лицам', 'Частным лицам']
    ])('links directly to both audiences and marks %s as current', (audience, currentLabel, otherLabel) => {
        const audienceNav = renderMenu(audience)
        const retailLink = audienceNav.getByRole('link', { name: 'Частным лицам' })
        const corporateLink = audienceNav.getByRole('link', { name: 'Юридическим лицам' })

        expect(retailLink).toHaveAttribute('href', '/')
        expect(corporateLink).toHaveAttribute('href', '/corporate')
        expect(audienceNav.getByRole('link', { name: currentLabel })).toHaveAttribute('aria-current', 'page')
        expect(audienceNav.getByRole('link', { name: otherLabel })).not.toHaveAttribute('aria-current', 'page')
    })
})