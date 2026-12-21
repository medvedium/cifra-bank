import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import page from '../../../../../content/pages/private/mainpage.json'
import PrivatePartnerDetails from './PrivatePartnerDetails'

describe('PrivatePartnerDetails', () => {
    it.each(page.partners.items)('renders the detail page for $partnerName', (partner) => {
        render(
            <PrivatePartnerDetails
                partners={[partner]}
                description={page.partners.detailDescription}
                websiteLabel={page.partners.websiteLabel}
                detailsLabel={page.partners.detailsLabel}
            />
        )

        expect(screen.getByRole('heading', { name: partner.title, level: 1 })).toBeInTheDocument()
        expect(screen.getByRole('heading', { name: partner.partnerName, level: 2 })).toBeInTheDocument()
        expect(screen.getByText(page.partners.detailDescription)).toBeInTheDocument()
        expect(screen.getByText(partner.details.description[0])).toBeInTheDocument()
        expect(screen.getByRole('heading', { name: partner.details.listTitle, level: 3 })).toBeInTheDocument()
        expect(screen.getByRole('list', { name: partner.details.listTitle }).querySelectorAll('li')).toHaveLength(
            partner.details.items.length
        )

        const partnerLink = screen.getByRole('link', { name: page.partners.websiteLabel })
        expect(partnerLink).toHaveAttribute('href', partner.details.websiteUrl)
        expect(partnerLink).toHaveAttribute('target', '_blank')
        expect(partnerLink).toHaveAttribute('rel', 'noopener noreferrer')
        expect(screen.queryByRole('button', { name: page.partners.detailsLabel })).not.toBeInTheDocument()
    })

    it('allows one partner at a time to be expanded when a page has several', () => {
        const partners = page.partners.items.filter(({ slug }) => slug === 'chastnaya-aviatsiya')

        expect(partners).toHaveLength(2)

        render(
            <PrivatePartnerDetails
                partners={partners}
                description={page.partners.detailDescription}
                websiteLabel={page.partners.websiteLabel}
                detailsLabel={page.partners.detailsLabel}
            />
        )

        const toggles = screen.getAllByRole('button', { name: page.partners.detailsLabel })
        const panels = toggles.map((toggle) => document.getElementById(toggle.getAttribute('aria-controls') ?? ''))

        expect(toggles[0]).toHaveAttribute('aria-expanded', 'true')
        expect(toggles[1]).toHaveAttribute('aria-expanded', 'false')
        expect(panels[0]).not.toHaveAttribute('hidden')
        expect(panels[1]).toHaveAttribute('hidden')

        fireEvent.click(toggles[0])
        expect(toggles[0]).toHaveAttribute('aria-expanded', 'false')
        expect(panels[0]).toHaveAttribute('hidden')

        fireEvent.click(toggles[1])
        expect(toggles[0]).toHaveAttribute('aria-expanded', 'false')
        expect(toggles[1]).toHaveAttribute('aria-expanded', 'true')
        expect(panels[1]).not.toHaveAttribute('hidden')
    })
})