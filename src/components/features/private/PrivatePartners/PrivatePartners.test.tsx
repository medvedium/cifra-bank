import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import page from '../../../../../content/pages/private/mainpage.json'
import PrivatePartners from './PrivatePartners'

describe('PrivatePartners', () => {
    afterEach(() => vi.unstubAllGlobals())

    it('показывает ссылки на страницы всех партнёров', () => {
        vi.stubGlobal('matchMedia', () => ({ matches: false }))
        render(<PrivatePartners partners={page.partners.items} title={page.partners.title} subtitle={page.partners.subtitle} />)

        expect(screen.getByRole('heading', { name: page.partners.title })).toBeInTheDocument()
        for (const partner of page.partners.items) {
            expect(screen.getByRole('link', { name: partner.title })).toHaveAttribute('href', `/partners/${partner.slug}`)
        }
        expect(screen.getByRole('button', { name: 'Назад' })).toBeDisabled()
    })

    it('показывает одну карточку для нескольких записей одной страницы партнёров', () => {
        vi.stubGlobal('matchMedia', () => ({ matches: false }))
        const [partner] = page.partners.items
        const partners = [partner, { ...partner, partnerName: 'Second partner' }]

        render(<PrivatePartners partners={partners} title={page.partners.title} subtitle={page.partners.subtitle} />)

        expect(screen.getAllByRole('link', { name: partner.title })).toHaveLength(1)
    })
})