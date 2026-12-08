'use client'

import type { KeyboardEvent } from 'react'
import Image from 'next/image'
import styles from './PrivateDepositsCard.module.scss'
import type { PrivateDepositCardContent } from '@/lib/content/types'
import Button from '@/components/ui/Button'
import Tooltip from '@/components/ui/Tooltip'
import { CalculatorIcon, HelpCircleIcon } from '@/components/ui/Icons'
import { useIsBelowLg } from '@/lib/hooks'

export interface PrivateDepositsCardProps {
    card: PrivateDepositCardContent
    selected?: boolean
    layout?: 'stack' | 'slider'
    tooltip?: string | null
    /** Desktop (lg+): клик по карточке выбирает тариф. */
    onSelect?: () => void
    /** Mobile: выбрать тариф и проскроллить к калькулятору. */
    onCalculate?: () => void
    /** Mobile: открыть модалку подробных условий. */
    onOpenDetails?: () => void
    calculateLabel?: string
    detailsLabel?: string
}

export default function PrivateDepositsCard({
    card,
    selected = false,
    layout = 'stack',
    tooltip,
    onSelect,
    onCalculate,
    onOpenDetails,
    calculateLabel = 'Рассчитать доходность',
    detailsLabel = 'Подробные условия'
}: PrivateDepositsCardProps) {
    const isBelowLg = useIsBelowLg()
    const isDesktop = !isBelowLg
    const showSelected = isDesktop && selected

    const caption = (
        <span className={styles.highlightCaption}>
            {card.highlight.caption}
            {tooltip ? (
                <Tooltip
                    content={tooltip}
                    trigger="click"
                    placement="top"
                    ariaLabel="Подробнее о доходности"
                >
                    <button
                        type="button"
                        className={styles.helpButton}
                        aria-label="Подробнее о доходности"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <HelpCircleIcon />
                    </button>
                </Tooltip>
            ) : card.highlight.footnote ? (
                <span
                    className={styles.footnote}
                    aria-hidden
                >
                    {' '}
                    *
                </span>
            ) : null}
        </span>
    )

    return (
        <article
            className={[
                styles.card,
                layout === 'stack' ? styles.stack : styles.slider,
                showSelected ? styles.selected : '',
                isDesktop ? styles.clickable : ''
            ]
                .filter(Boolean)
                .join(' ')}
            {...(isDesktop
                ? {
                      role: 'button' as const,
                      tabIndex: 0,
                      'aria-pressed': selected,
                      onClick: onSelect,
                      onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault()
                              onSelect?.()
                          }
                      }
                  }
                : {})}
        >
            <div className={styles.cover}>
                {card.cover ? (
                    <Image
                        src={card.cover.src}
                        alt=""
                        width={card.cover.width}
                        height={card.cover.height}
                        className={styles.coverImage}
                    />
                ) : null}
                <div
                    className={styles.coverShade}
                    aria-hidden
                />
                <h3 className={styles.cardTitle}>{card.title}</h3>
            </div>
            <div className={styles.body}>
                <div className={styles.highlightRow}>
                    <div className={styles.highlight}>
                        <div className={styles.highlightValueRow}>
                            {card.highlight.prefix ? (
                                <span className={styles.highlightPrefix}>
                                    {card.highlight.prefix}
                                </span>
                            ) : null}
                            <span className={styles.highlightValue}>{card.highlight.value}</span>
                        </div>
                        {caption}
                    </div>
                    <button
                        type="button"
                        className={`${styles.calcIcon} ${showSelected ? styles.calcIconActive : ''}`}
                        aria-label={calculateLabel}
                        tabIndex={isDesktop ? -1 : 0}
                        onClick={(event) => {
                            event.stopPropagation()
                            if (isDesktop) onSelect?.()
                            else onCalculate?.()
                        }}
                    >
                        <CalculatorIcon />
                    </button>
                </div>
                <ul className={styles.stats}>
                    {card.stats.map((stat) => (
                        <li
                            key={stat.label}
                            className={styles.stat}
                        >
                            <span className={styles.statValue}>{stat.value}</span>
                            <span className={styles.statLabel}>{stat.label}</span>
                        </li>
                    ))}
                </ul>
                <div
                    className={styles.actions}
                    onClick={(event) => event.stopPropagation()}
                    onKeyDown={(event) => event.stopPropagation()}
                >
                    <Button
                        type="button"
                        variant="outline"
                        color="primary"
                        onClick={onCalculate}
                    >
                        {calculateLabel}
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        color="dark"
                        onClick={onOpenDetails}
                    >
                        {detailsLabel}
                    </Button>
                </div>
            </div>
        </article>
    )
}
