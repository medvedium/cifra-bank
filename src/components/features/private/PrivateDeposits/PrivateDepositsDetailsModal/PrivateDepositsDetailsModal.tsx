'use client'

import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import type { PrivateDepositDetailsContent } from '@/lib/content/types'
import { useIsClient } from '@/lib/hooks'
import { ArrowRightLongIcon, HelpCircleIcon } from '@/components/ui/Icons'
import { PrivateCloseIcon } from '@/components/ui/private'
import Tooltip from '@/components/ui/Tooltip'
import styles from './PrivateDepositsDetailsModal.module.scss'

export interface PrivateDepositsDetailsModalProps {
    details: PrivateDepositDetailsContent
    onClose: () => void
    onCalculate?: () => void
}

const TOOLTIP_LABEL = 'Эффективная ставка'

export default function PrivateDepositsDetailsModal({
    details,
    onClose,
    onCalculate
}: PrivateDepositsDetailsModalProps) {
    const isClient = useIsClient()

    useEffect(() => {
        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'

        function onKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') onClose()
        }

        document.addEventListener('keydown', onKeyDown)
        return () => {
            document.body.style.overflow = previousOverflow
            document.removeEventListener('keydown', onKeyDown)
        }
    }, [onClose])

    if (!isClient) return null

    return createPortal(
        <div
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="private-deposit-details-title"
            onClick={onClose}
        >
            <div
                className={styles.panel}
                onClick={(event) => event.stopPropagation()}
            >
                {/* eslint-disable-next-line @next/next/no-img-element -- декоративный SVG из public */}
                <img
                    className={`${styles.decor} ${styles.decorMobile}`}
                    src="/assets/images/private/deposits/img-private-deposit-modal-pattern-mobile.svg"
                    alt=""
                    aria-hidden
                    data-accessibility-image
                />
                {/* eslint-disable-next-line @next/next/no-img-element -- декоративный SVG из public */}
                <img
                    className={`${styles.decor} ${styles.decorDesktop}`}
                    src="/assets/images/private/deposits/img-private-deposit-modal-pattern.svg"
                    alt=""
                    aria-hidden
                    data-accessibility-image
                />
                <button
                    type="button"
                    className={styles.close}
                    onClick={onClose}
                    aria-label="Закрыть"
                >
                    <PrivateCloseIcon />
                </button>

                <h2
                    id="private-deposit-details-title"
                    className={styles.title}
                >
                    {details.title}
                </h2>

                <dl className={styles.rows}>
                    {details.rows.map((row) => {
                        const withTooltip =
                            details.tooltip && row.label.includes(TOOLTIP_LABEL)
                        return (
                            <div
                                key={row.label}
                                className={styles.row}
                            >
                                <dt className={styles.label}>
                                    <span>{row.label}</span>
                                    {withTooltip ? (
                                        <Tooltip
                                            content={details.tooltip}
                                            trigger="click"
                                            placement="bottom"
                                            ariaLabel="Подробнее об эффективной ставке"
                                        >
                                            <button
                                                type="button"
                                                className={styles.helpButton}
                                                aria-label="Подробнее об эффективной ставке"
                                            >
                                                <HelpCircleIcon />
                                            </button>
                                        </Tooltip>
                                    ) : null}
                                </dt>
                                <dd className={styles.value}>{row.value}</dd>
                            </div>
                        )
                    })}
                </dl>

                {onCalculate ? (
                    <button
                        type="button"
                        className={styles.cta}
                        onClick={onCalculate}
                    >
                        {details.ctaLabel}
                        <ArrowRightLongIcon />
                    </button>
                ) : null}
            </div>
        </div>,
        document.body
    )
}
