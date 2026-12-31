import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { usePathname } from 'next/navigation'
import HeaderPrivate from './HeaderPrivate'
import styles from './HeaderPrivate.module.scss'

vi.mock('next/navigation', () => ({
    usePathname: vi.fn()
}))

describe('HeaderPrivate', () => {
    it.each(['/private-banking', '/private-banking/'])(
        'uses the light overlay tone only on the Private Banking home page %s',
        (pathname) => {
            vi.mocked(usePathname).mockReturnValue(pathname)

            render(<HeaderPrivate menuItems={[]} tone="light" />)

            expect(screen.getByRole('banner')).toHaveClass(styles.toneLight, styles.overlay)
        }
    )

    it('uses the dark in-flow tone on partner pages', () => {
        vi.mocked(usePathname).mockReturnValue('/partners/auto')

        render(<HeaderPrivate menuItems={[]} tone="light" />)

        expect(screen.getByRole('banner')).toHaveClass(styles.toneDark)
        expect(screen.getByRole('banner')).not.toHaveClass(styles.overlay)
    })

    it.each(['/private-banking', '/partners/chastnaya-aviatsiya'])(
        'links the consultation CTA to the current page form on %s',
        (pathname) => {
            vi.mocked(usePathname).mockReturnValue(pathname)

            render(<HeaderPrivate menuItems={[]} tone="light" />)

            expect(screen.getByRole('link', { name: 'Получить консультацию' })).toHaveAttribute('href', '#request')
        }
    )

    it('closes the mobile menu after activating the consultation link', () => {
        vi.mocked(usePathname).mockReturnValue('/partners/chastnaya-aviatsiya')

        render(<HeaderPrivate menuItems={[]} tone="light" />)

        const menuToggle = screen.getByRole('button', { name: 'Открыть меню' })
        const panel = document.getElementById(menuToggle.getAttribute('aria-controls') ?? '')

        fireEvent.click(menuToggle)

        expect(screen.getByRole('banner')).toHaveClass(styles.isOpen)
        expect(panel).not.toBeNull()
        const consultationLink = within(panel as HTMLElement).getByRole('link', { name: 'Получить консультацию' })
        expect(consultationLink).toHaveAttribute('href', '#request')

        fireEvent.click(consultationLink)

        expect(panel).not.toBeVisible()
        expect(screen.getByRole('banner')).not.toHaveClass(styles.isOpen)
    })
})