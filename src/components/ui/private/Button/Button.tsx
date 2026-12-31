'use client'

import type { ReactNode } from 'react'
import Link from '@/components/ui/SiteLink'
import styles from './Button.module.scss'

type ButtonType =
    | 'primary'
    | 'secondary'
    | 'secondaryDark'
    | 'outlineOnDark'
    | 'glass'
    | 'text'
    | 'textSecondary'
type ButtonSize = 'L' | 'S'

type Props = {
    children: ReactNode
    type?: 'button' | 'submit'
    variant?: ButtonType
    size?: ButtonSize
    disabled?: boolean
    loading?: boolean
    href?: string
    target?: '_self' | '_blank'
    className?: string
    onClick?: () => void
    'aria-label'?: string
    'aria-pressed'?: boolean
}

function ButtonLink({
    href,
    className,
    children,
    ariaLabel,
    ariaBusy,
    target,
    onClick
}: {
    href: string
    className: string
    children: ReactNode
    ariaLabel?: string
    ariaBusy?: boolean
    target?: '_self' | '_blank'
    onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void
}) {
    const openInNewTab = target === '_blank' || (!target && href.startsWith('http'))

    if (openInNewTab || href.startsWith('http') || href.startsWith('#')) {
        return (
            <a
                className={className}
                href={href}
                target={openInNewTab ? '_blank' : undefined}
                rel={openInNewTab ? 'noopener noreferrer' : undefined}
                aria-label={ariaLabel}
                aria-busy={ariaBusy}
                onClick={onClick}
            >
                {children}
            </a>
        )
    }

    return (
        <Link
            href={href}
            className={className}
            aria-label={ariaLabel}
            aria-busy={ariaBusy}
            onClick={onClick}
        >
            {children}
        </Link>
    )
}

export default function Button({
    children,
    type = 'button',
    variant = 'primary',
    size = 'L',
    disabled = false,
    loading = false,
    href,
    target,
    className = '',
    onClick,
    'aria-label': ariaLabel,
    'aria-pressed': ariaPressed
}: Props) {
    const classNames = [
        styles.button,
        styles[variant],
        styles[`size${size}`],
        disabled && styles.disabled,
        loading && styles.loading,
        className
    ]
        .filter(Boolean)
        .join(' ')

    const content = loading ? (
        <>
            <span className={styles.spinner} aria-hidden />
            <span className={styles.contentHidden}>{children}</span>
        </>
    ) : (
        children
    )

    function handleClick(event: React.MouseEvent<HTMLElement>) {
        if (loading) {
            event.preventDefault()
            return
        }
        onClick?.()
    }

    if (href && !disabled) {
        return (
            <ButtonLink
                href={href}
                className={classNames}
                ariaLabel={ariaLabel}
                ariaBusy={loading || undefined}
                target={target}
                onClick={handleClick}
            >
                {content}
            </ButtonLink>
        )
    }

    return (
        <button
            type={type}
            className={classNames}
            disabled={disabled || loading}
            aria-label={ariaLabel}
            aria-busy={loading || undefined}
            onClick={onClick}
            aria-pressed={ariaPressed}
        >
            {content}
        </button>
    )
}
