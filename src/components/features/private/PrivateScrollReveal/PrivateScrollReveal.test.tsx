import { act, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import PrivateScrollReveal from './PrivateScrollReveal'

let intersectionCallback: IntersectionObserverCallback
let observerOptions: IntersectionObserverInit | undefined
const observe = vi.fn()
const unobserve = vi.fn()
const disconnect = vi.fn()

class MockIntersectionObserver {
    constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
        intersectionCallback = callback
        observerOptions = options
    }

    observe = observe
    unobserve = unobserve
    disconnect = disconnect
}

describe('PrivateScrollReveal', () => {
    beforeEach(() => {
        observe.mockClear()
        unobserve.mockClear()
        disconnect.mockClear()
        observerOptions = undefined
        vi.stubGlobal('IntersectionObserver', MockIntersectionObserver)
    })

    afterEach(() => {
        vi.restoreAllMocks()
        vi.unstubAllGlobals()
    })

    it('reveals an off-screen element once it intersects the viewport', () => {
        render(
            <PrivateScrollReveal as="section" delay={50} data-testid="reveal-section">
                <p>Секция Private</p>
            </PrivateScrollReveal>
        )

        const section = screen.getByTestId('reveal-section')

        expect(section.tagName).toBe('SECTION')
        expect(section).toHaveAttribute('data-reveal-ready', 'true')
        expect(section).not.toHaveAttribute('data-revealed')
        expect(section).toHaveStyle('--private-reveal-delay: 50ms')
        expect(observe).toHaveBeenCalledWith(section)
        expect(observerOptions).toMatchObject({ threshold: 0.1, rootMargin: '0px 0px -120px 0px' })

        act(() => {
            intersectionCallback(
                [{ isIntersecting: true, target: section } as unknown as IntersectionObserverEntry],
                {} as IntersectionObserver
            )
        })

        expect(section).toHaveAttribute('data-revealed', 'true')
        expect(unobserve).toHaveBeenCalledWith(section)
    })

    it('animates an initially visible element when animateOnLoad is enabled', () => {
        vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
            left: 100,
            right: 400,
            top: 100,
            bottom: 400
        } as DOMRect)

        render(
            <PrivateScrollReveal as="section" animateOnLoad data-testid="initial-section">
                <p>Видимая секция</p>
            </PrivateScrollReveal>
        )

        const section = screen.getByTestId('initial-section')

        expect(section).toHaveAttribute('data-reveal-ready', 'true')
        expect(section).toHaveAttribute('data-revealed', 'true')
        expect(section).toHaveAttribute('data-reveal-initial', 'true')
        expect(observe).not.toHaveBeenCalled()
    })

    it('starts the animateOnLoad animation in server HTML without waiting for hydration', () => {
        const html = renderToString(
            <PrivateScrollReveal as="section" animateOnLoad>
                <p>Секция</p>
            </PrivateScrollReveal>
        )

        expect(html).toContain('data-reveal-initial="true"')
        expect(html).not.toContain('data-reveal-ready')
    })

    it('does not animate an initially visible element unless animateOnLoad is enabled', () => {
        vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
            left: 100,
            right: 400,
            top: 100,
            bottom: 400
        } as DOMRect)

        render(
            <PrivateScrollReveal as="section" data-testid="initial-section">
                <p>Видимая секция</p>
            </PrivateScrollReveal>
        )

        const section = screen.getByTestId('initial-section')

        expect(section).toHaveAttribute('data-revealed', 'true')
        expect(section).not.toHaveAttribute('data-reveal-initial')
        expect(observe).not.toHaveBeenCalled()
    })

    it('observes elements outside the horizontal viewport even when vertically visible', () => {
        vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
            left: 1100,
            right: 1400,
            top: 100,
            bottom: 400
        } as DOMRect)

        render(
            <PrivateScrollReveal animateOnLoad data-testid="offscreen-card">
                <p>Карточка за пределами экрана</p>
            </PrivateScrollReveal>
        )

        const card = screen.getByTestId('offscreen-card')

        expect(card).toHaveAttribute('data-reveal-ready', 'true')
        expect(card).not.toHaveAttribute('data-revealed')
        expect(card).not.toHaveAttribute('data-reveal-initial')
        expect(observe).toHaveBeenCalledWith(card)
    })
})