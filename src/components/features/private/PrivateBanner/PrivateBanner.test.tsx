import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import page from '../../../../../content/pages/private/mainpage.json'
import PrivateBanner from './index'

describe('PrivateBanner', () => {
    it('берёт изображения для обеих версий из контента', () => {
        const content = {
            ...page.banner,
            image: { mobile: '/mobile-test.webp', desktop: '/desktop-test.webp' }
        }
        render(<PrivateBanner content={content} />)

        const banner = screen.getByRole('heading', { name: content.title }).parentElement?.parentElement?.parentElement
        expect(banner).toHaveStyle({
            '--banner-mobile-image': 'url("/mobile-test.webp")',
            '--banner-desktop-image': 'url("/desktop-test.webp")'
        })
    })
})