'use client'

import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useIsClient } from '@/lib/hooks'
import { ArrowRightLongIcon } from '@/components/ui/Icons'
import { PrivateButton, PrivateCloseIcon } from '@/components/ui/private'
import type { PrivateOfferCardContent } from '@/lib/content/types'
import base from '@/components/features/private/PrivateDeposits/PrivateDepositsDetailsModal/PrivateDepositsDetailsModal.module.scss'
import styles from './PrivateSavingsModal.module.scss'

export default function PrivateSavingsModal({
    details,
    onClose
}: {
    details: NonNullable<PrivateOfferCardContent['details']>
    onClose: () => void
}) {
    const isClient = useIsClient()
    const closeRef = useRef<HTMLButtonElement>(null)

    useEffect(() => {
        const previousOverflow = document.body.style.overflow
        const previousPaddingRight = document.body.style.paddingRight
        const previousFocus = document.activeElement as HTMLElement | null
        const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth
        if (scrollbarWidth > 0) {
            const paddingRight = parseFloat(window.getComputedStyle(document.body).paddingRight) || 0
            document.body.style.paddingRight = `${paddingRight + scrollbarWidth}px`
        }
        document.body.style.overflow = 'hidden'
        closeRef.current?.focus()
        function onKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') onClose()
            if (event.key === 'Tab') {
                const controls = closeRef.current?.parentElement?.querySelectorAll<HTMLElement>('button, a[href]')
                if (!controls?.length) return
                const first = controls[0]
                const last = controls[controls.length - 1]
                if (event.shiftKey && document.activeElement === first) {
                    event.preventDefault()
                    last.focus()
                } else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault()
                    first.focus()
                }
            }
        }
        document.addEventListener('keydown', onKeyDown)
        return () => {
            document.body.style.overflow = previousOverflow
            document.body.style.paddingRight = previousPaddingRight
            document.removeEventListener('keydown', onKeyDown)
            previousFocus?.focus()
        }
    }, [onClose])

    if (!isClient) return null

    return createPortal(
        <div
            className={base.modal}
            onClick={onClose}
        >
            <div
                className={`${base.panel} ${styles.panel}`}
                data-accessibility-background
                role="dialog"
                aria-modal="true"
                aria-labelledby="private-savings-title"
                onClick={(event) => event.stopPropagation()}
            >
                <button
                    ref={closeRef}
                    type="button"
                    className={base.close}
                    onClick={onClose}
                    aria-label="Закрыть"
                >
                    <PrivateCloseIcon />
                </button>
                <h2
                    id="private-savings-title"
                    className={base.title}
                >
                    {details.title}
                </h2>
                <dl className={`${base.rows} ${styles.rows}`}>
                    {details.rows.map((row) => (
                        <div
                            key={row.label}
                            className={`${base.row} ${styles.row}`}
                        >
                            <dt className={base.label}>{row.label}</dt>
                            <dd className={`${base.value} ${styles.value}`}>
                                {row.value}
                                {row.note && <p className={styles.note}>{row.note}</p>}
                            </dd>
                        </div>
                    ))}
                </dl>
                <div className={styles.action}>
                    <PrivateButton
                        href={details.cta.href}
                        onClick={onClose}
                        variant="primary"
                    >
                        {details.cta.label}
                        <ArrowRightLongIcon />
                    </PrivateButton>
                </div>
            </div>
        </div>,
        document.body
    )
}
