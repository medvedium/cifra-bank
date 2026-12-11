'use client'

import { forwardRef, type FocusEventHandler, type InputHTMLAttributes } from 'react'
import styles from './Field.module.scss'

type FieldSize = 'L' | 'S'

type Props = {
    label: string
    value: string
    name: string
    onChange: (value: string) => void
    size?: FieldSize
    type?: 'text' | 'tel' | 'email' | 'password'
    inputMode?: InputHTMLAttributes<HTMLInputElement>['inputMode']
    error?: string
    hint?: string
    isDisabled?: boolean
    isReadOnly?: boolean
    className?: string
    onBlur?: FocusEventHandler<HTMLInputElement>
    onFocus?: FocusEventHandler<HTMLInputElement>
    autoComplete?: string
}

const Field = forwardRef<HTMLInputElement, Props>(function Field(
    {
        label,
        value,
        name,
        onChange,
        size = 'L',
        type = 'text',
        inputMode,
        error,
        hint,
        isDisabled,
        isReadOnly,
        className = '',
        onBlur,
        onFocus,
        autoComplete
    },
    ref
) {
    const filled = value.trim().length > 0
    const showError = Boolean(error)

    const rootClass = [
        styles.root,
        styles[`size${size}`],
        filled && styles.filled,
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
                    value={value}
                    placeholder={label}
                    disabled={isDisabled}
                    readOnly={isReadOnly}
                    autoComplete={autoComplete}
                    aria-invalid={showError || undefined}
                    aria-describedby={showError || hint ? `${name}-hint` : undefined}
                    onChange={(event) => onChange(event.target.value)}
                    onBlur={onBlur}
                    onFocus={onFocus}
                />
            </label>
            {showError || hint ? (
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
