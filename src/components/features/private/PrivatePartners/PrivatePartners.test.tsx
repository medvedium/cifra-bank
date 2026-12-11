import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import page from '../../../../../content/pages/private/mainpage.json'
import PrivatePartners from './PrivatePartners'

describe('PrivatePartners', () => {
    afterEach(() => vi.unstubAllGlobals())

    it('показывает ссылки на страницы всех партнёров', () => {
        vi.stubGlobal('matchMedia', () => ({ matches: false }))
        render(<PrivatePartners partners={page.partners} title={page.partnersTitle} subtitle={page.partnersSubtitle} />)

        expect(screen.getByRole('heading', { name: page.partnersTitle })).toBeInTheDocument()
        for (const partner of page.partners) {
            expect(screen.getByRole('link', { name: partner.title })).toHaveAttribute('href', `/partners/${partner.slug}`)
        }
        expect(screen.getByRole('button', { name: 'Назад' })).toBeDisabled()
    })
})