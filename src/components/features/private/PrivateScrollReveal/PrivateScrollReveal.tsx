'use client'

import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, HTMLAttributes } from 'react'
import styles from './PrivateScrollReveal.module.scss'

type ElementTag = 'div' | 'section' | 'li'

interface PrivateScrollRevealProps extends HTMLAttributes<HTMLElement> {
    as?: ElementTag
    delay?: number
    animateOnLoad?: boolean
}

export default function PrivateScrollReveal({
    as = 'div',
    children,
    className,
    delay = 0,
    animateOnLoad = false,
    style,
    ...props
}: PrivateScrollRevealProps) {
    const elementRef = useRef<HTMLElement | null>(null)
    const [isReady, setIsReady] = useState(false)
    const [isRevealed, setIsRevealed] = useState(false)
    // animateOnLoad анимируется CSS-ом с первого кадра, не дожидаясь гидрации.
    const [isInitialReveal, setIsInitialReveal] = useState(animateOnLoad)

    useEffect(() => {
        const element = elementRef.current
        if (!element) return

        const reduceMotion = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
        const rect = element.getBoundingClientRect()
        const isInitiallyVisible = rect.left < window.innerWidth && rect.right > 0 && rect.top < window.innerHeight && rect.bottom > 0

        setIsReady(true)

        if (reduceMotion || typeof IntersectionObserver === 'undefined' || (isInitiallyVisible && !animateOnLoad)) {
            setIsRevealed(true)
            return
        }

        if (isInitiallyVisible) {
            setIsInitialReveal(true)
            setIsRevealed(true)
            return
        }

        // Вне экрана стартовая анимация прошла незаметно — дальше проявление по скроллу.
        setIsInitialReveal(false)

        const observer = new IntersectionObserver(([entry]) => {
            if (!entry?.isIntersecting) return

            setIsRevealed(true)
            observer.unobserve(element)
        }, { threshold: 0.1, rootMargin: '0px 0px -120px 0px' })

        observer.observe(element)
        return () => observer.disconnect()
    }, [animateOnLoad])

    const setElementRef = (element: HTMLElement | null) => {
        elementRef.current = element
    }
    const revealStyle = {
        ...style,
        '--private-reveal-delay': `${Math.max(0, delay)}ms`
    } as CSSProperties
    const revealProps = {
        ...props,
        className: [styles.reveal, className].filter(Boolean).join(' '),
        style: revealStyle,
        'data-reveal-ready': isReady ? 'true' : undefined,
        'data-revealed': isRevealed ? 'true' : undefined,
        'data-reveal-initial': isInitialReveal ? 'true' : undefined
    }

    if (as === 'section') {
        return (
            <section ref={setElementRef} {...revealProps}>
                {children}
            </section>
        )
    }

    if (as === 'li') {
        return (
            <li ref={setElementRef} {...revealProps}>
                {children}
            </li>
        )
    }

    return (
        <div ref={setElementRef} {...revealProps}>
            {children}
        </div>
    )
}