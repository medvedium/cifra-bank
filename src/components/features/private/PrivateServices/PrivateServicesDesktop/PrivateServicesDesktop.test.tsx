import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useReducedMotionConfig } from 'motion/react'
import type { PrivateService } from '@/lib/content/types'
import styles from './PrivateServicesDesktop.module.scss'
import PrivateServicesDesktop from './PrivateServicesDesktop'

vi.mock('motion/react', async (importOriginal) => ({
    ...(await importOriginal<typeof import('motion/react')>()),
    useReducedMotionConfig: vi.fn()
}))

vi.mock('@/components/features/private/PrivateServices/ServiceCard/ServiceCard', () => ({
    default: ({ item, onSelect }: { item: { slug: string; title: string }; onSelect: (slug: string) => void }) => (
        <button type="button" onClick={() => onSelect(item.slug)}>
            {item.title}
        </button>
    )
}))

vi.mock('@/components/features/private/PrivateServices/ServiceCover/ServiceCover', () => ({
    default: () => <div />
}))

vi.mock('@/components/features/private/PrivateServices/ServiceCardPanel/ServiceCardPanel', () => ({
    default: () => <div />
}))

const services: PrivateService = {
    id: 'services',
    title: 'Services',
    subtitle: 'Private services',
    items: [
        {
            slug: 'concierge',
            title: 'Concierge',
            description: 'Description',
            descriptionMobile: 'Mobile description',
            icon: 'concierge',
            logo: null,
            cover: {
                desktop: { src: '/cover.webp', width: 1, height: 1 },
                mobile: { src: '/cover.webp', width: 1, height: 1 }
            },
            details: {
                title: 'Details',
                body: { kind: 'bullets', columns: 1, items: [] },
                informer: null,
                contacts: null,
                media: null
            }
        }
    ]
}

describe('PrivateServicesDesktop', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('expands in place over the hidden grid and collapses back on Escape', () => {
        vi.mocked(useReducedMotionConfig).mockReturnValue(true)

        const { container } = render(<PrivateServicesDesktop data={services} />)
        const grid = container.querySelector(`.${styles.grid}`)

        fireEvent.click(screen.getByRole('button', { name: 'Concierge' }))

        expect(container.querySelector('[data-expanded-slot]')).not.toBeNull()
        expect(container.querySelector(`.${styles.grid}`)).toBe(grid)
        expect(grid).toHaveAttribute('aria-hidden', 'true')

        fireEvent.keyDown(document, { key: 'Escape' })

        expect(container.querySelector('[data-expanded-slot]')).toBeNull()
        expect(grid).not.toHaveAttribute('aria-hidden')
    })

    it('shows the collapsed card over the growing slot while opening', () => {
        vi.mocked(useReducedMotionConfig).mockReturnValue(false)

        const { container } = render(<PrivateServicesDesktop data={services} />)

        fireEvent.click(screen.getByRole('button', { name: 'Concierge' }))

        expect(container.querySelector(`[data-animating] .${styles.ghost}`)).not.toBeNull()
    })
})