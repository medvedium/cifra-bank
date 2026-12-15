'use client'

import { forwardRef, useState, type ChangeEvent, type FocusEventHandler, type InputHTMLAttributes } from 'react'
import styles from './Field.module.scss'

type FieldSize = 'L' | 'S'

type Props = {
    label: string
    value: string
    name: string
    onChange: (value: string) => void
    size?: FieldSize
    /** Высота 56px рядом с кнопкой. Плавающий label сохраняется. */
    compact?: boolean
    type?: 'text' | 'tel' | 'email' | 'password'
    inputMode?: InputHTMLAttributes<HTMLInputElement>['inputMode']
    error?: string
    isInvalid?: boolean
    hint?: string
    isDisabled?: boolean
    isReadOnly?: boolean
    className?: string
    onBlur?: FocusEventHandler<HTMLInputElement>
    onFocus?: FocusEventHandler<HTMLInputElement>
    autoComplete?: string
    maskOwned?: boolean
}

const Field = forwardRef<HTMLInputElement, Props>(function Field(
    {
        label,
        value,
        name,
        onChange,
        size = 'L',
        compact = false,
        type = 'text',
        inputMode,
        error,
        isInvalid,
        hint,
        isDisabled,
        isReadOnly,
        className = '',
        onBlur,
        onFocus,
        autoComplete,
        maskOwned = false
    },
    ref
) {
    const [focused, setFocused] = useState(false)
    const filled = value.trim().length > 0
    const floated = focused || filled
    const showError = Boolean(error || isInvalid)

    const rootClass = [
        styles.root,
        styles[`size${size}`],
        compact && styles.compact,
        floated && styles.floated,
        showError && styles.hasError,
        isDisabled && styles.disabled,
        className
    ]
        .filter(Boolean)
        .join(' ')

    return (
        <div className={rootClass}>
            <label className={styles.cell}>
                <span className={styles.label}>{label}</span>
                <input
                    ref={ref}
                    className={styles.input}
                    name={name}
                    type={type}
                    inputMode={inputMode}
                    {...(maskOwned
                        ? {}
                        : {
                              value,
                              onChange: (event: ChangeEvent<HTMLInputElement>) =>
                                  onChange(event.target.value)
                          })}
                    placeholder=" "
                    disabled={isDisabled}
                    readOnly={isReadOnly}
                    autoComplete={autoComplete}
                    aria-label={label}
                    aria-invalid={showError || undefined}
                    aria-describedby={error || hint ? `${name}-hint` : undefined}
                    onBlur={(event) => {
                        setFocused(false)
                        onBlur?.(event)
                    }}
                    onFocus={(event) => {
                        setFocused(true)
                        onFocus?.(event)
                    }}
                />
            </label>
            {error || hint ? (
                <p
                    id={`${name}-hint`}
                    className={showError ? styles.errorText : styles.hint}
                    role={showError ? 'alert' : undefined}
                >
                    {error || hint}
                </p>
            ) : null}
        </div>
    )
})

export default Field
