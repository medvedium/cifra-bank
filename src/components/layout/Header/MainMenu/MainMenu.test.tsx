import type { ReactNode } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { usePathname } from 'next/navigation'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { MainMenuItem } from '@/lib/content/types'
import MainMenu from './MainMenu'

vi.mock('next/navigation', () => ({
    usePathname: vi.fn()
}))

vi.mock('next/link', () => ({
    default: ({
        children,
        href,
        className
    }: {
        children: ReactNode
        href: string
        className?: string
    }) => (
        <a
            href={href}
            className={className}
        >
            {children}
        </a>
    )
}))

const items: MainMenuItem[] = [
    { label: 'Расчетный счет', href: '/corporate' },
    {
        label: 'Валютные платежи',
        dropdown: { columns: [[{ label: 'Валютный контроль', href: '/corporate/currency-control' }]] }
    },
    { label: 'Депозиты', href: '/corporate/deposits' },
    {
        label: 'Платежные сервисы',
        dropdown: { columns: [[{ label: 'Интернет-эквайринг', href: '/corporate/acquiring' }]] }
    },
    { label: 'Овердрафт', href: '/corporate/overdraft' },
    {
        label: 'О банке',
        dropdown: {
            columns: [
                [{ label: 'Общая информация', href: '/information/' }],
                [{ label: 'Контакты', href: '/corporate/contacts/' }]
            ]
        }
    }
]

const widths: Record<string, number> = {
    'Расчетный счет': 120,
    'Валютные платежи': 130,
    Депозиты: 80,
    'Платежные сервисы': 140,
    Овердрафт: 90,
    'О банке': 70,
    Ещё: 50
}

const clientWidthDescriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientWidth')
const offsetWidthDescriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth')

function mockMenuMetrics(available: number) {
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
        configurable: true,
        get() {
            return this.getAttribute('aria-label') === 'Разделы сайта' ? available : 0
        }
    })

    Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
        configurable: true,
        get() {
            return widths[this.textContent?.trim() ?? ''] ?? 0
        }
    })
}

beforeEach(() => {
    vi.mocked(usePathname).mockReturnValue('/corporate')
    vi.stubGlobal(
        'matchMedia',
        vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })
    )
    vi.stubGlobal(
        'ResizeObserver',
        class {
            observe() {}
            disconnect() {}
        }
    )
})

afterEach(() => {
    vi.unstubAllGlobals()

    if (clientWidthDescriptor) {
        Object.defineProperty(HTMLElement.prototype, 'clientWidth', clientWidthDescriptor)
    }

    if (offsetWidthDescriptor) {
        Object.defineProperty(HTMLElement.prototype, 'offsetWidth', offsetWidthDescriptor)
    }
})

function renderMenu(available: number) {
    mockMenuMetrics(available)

    return render(
        <nav aria-label="Разделы сайта">
            <MainMenu items={items} />
        </nav>
    )
}

describe('MainMenu overflow', () => {
    it('оставляет все пункты в строке, если они помещаются', () => {
        renderMenu(700)

        expect(screen.queryByRole('button', { name: 'Ещё' })).not.toBeInTheDocument()
        expect(screen.getByRole('link', { name: 'Овердрафт' })).toBeVisible()
    })

    it('прячет непоместившиеся пункты в «Ещё» и показывает разные виды пунктов панели', () => {
        renderMenu(320)

        expect(screen.getByRole('button', { name: 'Ещё' })).toBeInTheDocument()
        expect(screen.queryByRole('link', { name: 'Депозиты' })).not.toBeInTheDocument()

        fireEvent.click(screen.getByRole('button', { name: 'Ещё' }))

        const morePanel = document.getElementById(screen.getByRole('button', { name: 'Ещё' }).getAttribute('aria-controls') ?? '')

        expect(morePanel).not.toBeNull()
        expect(screen.getByRole('link', { name: 'Депозиты' })).toHaveAttribute('href', '/corporate/deposits')
        expect(morePanel).toHaveTextContent('Платежные сервисы')
        expect(screen.getByRole('link', { name: 'Интернет-эквайринг' })).toBeInTheDocument()
        expect(screen.getByRole('link', { name: 'Овердрафт' })).toBeInTheDocument()
        expect(morePanel).toHaveTextContent('О банке')
        expect(screen.getByRole('link', { name: 'Контакты' })).toBeInTheDocument()
    })
})
