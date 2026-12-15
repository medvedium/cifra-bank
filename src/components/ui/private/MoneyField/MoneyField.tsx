'use client'

import { useEffect, useRef, useState } from 'react'
import RangeSlider from '@/components/ui/RangeSlider'
import {
    type AmountCurrency,
    caretAfterLastDigit,
    caretIndexAfterFormat,
    clampAmount,
    formatAmount,
    parseAmount,
    reconcileAmountDigits
} from '@/lib/helpers/amountFormat'
import styles from './MoneyField.module.scss'

type Props = {
    label: string
    name: string
    value: number
    onChange: (value: number) => void
    min?: number
    max?: number
    step?: number
    minLabel?: string
    maxLabel?: string
    currency?: AmountCurrency
    size?: 'L' | 'S'
    isDisabled?: boolean
    className?: string
}

export default function MoneyField({
    label,
    name,
    value,
    onChange,
    min = 0,
    max = 100_000_000,
    step = 1000,
    minLabel,
    maxLabel,
    currency = 'rub',
    size = 'L',
    isDisabled,
    className = ''
}: Props) {
    const fieldRef = useRef<HTMLInputElement>(null)
    const focused = useRef(false)
    const draftRef = useRef(formatAmount(value, currency))
    const [draft, setDraft] = useState(() => formatAmount(value, currency))

    const setDraftValue = (next: string) => {
        draftRef.current = next
        setDraft(next)
    }

    useEffect(() => {
        if (focused.current) return
        setDraftValue(formatAmount(value, currency))
    }, [value, currency])

    const commit = (next: number) => {
        const clamped = clampAmount(next, min, max)
        setDraftValue(formatAmount(clamped, currency))
        if (clamped !== value) onChange(clamped)
    }

    const placeCaret = (formatted: string, digitCaret: number) => {
        requestAnimationFrame(() => {
            const el = fieldRef.current
            if (!el) return
            const nextCaret = caretIndexAfterFormat(formatted, digitCaret, currency)
            el.setSelectionRange(nextCaret, nextCaret)
        })
    }

    return (
        <div className={`${styles.root} ${styles[`size${size}`]} ${className}`.trim()}>
            <span className={styles.label}>{label}</span>
            <div className={styles.control}>
                <input
                    ref={fieldRef}
                    className={styles.input}
                    name={name}
                    value={draft}
                    disabled={isDisabled}
                    inputMode="numeric"
                    aria-label={label}
                    onFocus={() => {
                        focused.current = true
                        requestAnimationFrame(() => {
                            const el = fieldRef.current
                            if (!el) return
                            const pos = caretAfterLastDigit(el.value)
                            el.setSelectionRange(pos, pos)
                        })
                    }}
                    onBlur={() => {
                        focused.current = false
                        const parsed = parseAmount(draftRef.current)
                        commit(parsed ?? min)
                    }}
                    onChange={(event) => {
                        const raw = event.currentTarget.value
                        const caret = event.currentTarget.selectionStart ?? raw.length
                        const { digits, digitCaret } = reconcileAmountDigits(draftRef.current, raw, caret)

                        if (!digits) {
                            setDraftValue('')
                            return
                        }

                        const parsed = Number(digits)
                        if (!Number.isFinite(parsed)) return

                        const formatted = formatAmount(parsed, currency)
                        setDraftValue(formatted)

                        if (parsed >= min && parsed <= max && parsed !== value) onChange(parsed)
                        placeCaret(formatted, digitCaret)
                    }}
                />
                <div className={styles.slider}>
                    <RangeSlider
                        value={value}
                        min={min}
                        max={max}
                        step={step}
                        onChange={onChange}
                        ariaLabel={label}
                    />
                </div>
            </div>
            {(minLabel || maxLabel) && (
                <div className={styles.limits}>
                    <span>{minLabel}</span>
                    <span>{maxLabel}</span>
                </div>
            )}
        </div>
    )
}
