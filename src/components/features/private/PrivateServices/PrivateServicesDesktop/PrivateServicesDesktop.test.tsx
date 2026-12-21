import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { PrivateService } from '@/lib/content/types'
import styles from './PrivateServicesDesktop.module.scss'
import PrivateServicesDesktop from './PrivateServicesDesktop'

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

    it('renders the FLIP overlay outside the reveal-wrapped stage', () => {
        vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
            top: 100,
            left: 100,
            width: 1200,
            height: 644,
            right: 1300,
            bottom: 744
        } as DOMRect)

        const { container } = render(<PrivateServicesDesktop data={services} />)

        fireEvent.click(screen.getByRole('button', { name: 'Concierge' }))

        const overlays = document.body.getElementsByClassName(styles.flipOverlay)

        expect(overlays).toHaveLength(1)
        expect(overlays[0].parentElement).toBe(document.body)
        expect(container.contains(overlays[0])).toBe(false)
    })
})