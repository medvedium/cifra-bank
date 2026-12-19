'use client'

import { useId, useState } from 'react'
import { ChevronIcon } from '@/components/ui/Icons'
import { PrivateChevronIcon } from '@/components/ui/private'
import styles from './AccordionItem.module.scss'

type AccordionAppearance = 'retail' | 'private'

export interface AccordionItemProps {
    title: string
    children: React.ReactNode
    disabled?: boolean
    defaultOpen?: boolean
    open?: boolean
    onOpenChange?: (open: boolean) => void
    appearance?: AccordionAppearance
}

export default function AccordionItem({
    title,
    children,
    disabled,
    defaultOpen,
    open,
    onOpenChange,
    appearance = 'retail'
}: AccordionItemProps) {
    const [internalOpen, setInternalOpen] = useState<boolean>(defaultOpen ?? false)
    const isControlled = open !== undefined
    const isOpen = isControlled ? open : internalOpen
    const panelId = useId()

    const handleToggle = () => {
        if (disabled) return
        const nextOpen = !isOpen
        if (!isControlled) {
            setInternalOpen(nextOpen)
        }
        onOpenChange?.(nextOpen)
    }

    return (
        <div className={`${styles.item} ${isOpen ? styles.open : ''}`} data-appearance={appearance}>
            <button
                className={styles.title}
                type="button"
                disabled={disabled}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={handleToggle}
            >
                <span>{title}</span>
                {appearance === 'private' ? (
                    <PrivateChevronIcon className={styles.chevron} />
                ) : (
                    <ChevronIcon className={styles.chevron} />
                )}
            </button>
            <div
                className={styles.content}
                id={panelId}
                aria-hidden={!isOpen}
                inert={!isOpen}
            >
                <div className={styles.contentClip}>
                    <div className={styles.contentInner}>{children}</div>
                </div>
            </div>
        </div>
    )
}
