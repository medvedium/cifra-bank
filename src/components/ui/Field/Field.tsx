'use client'

import { forwardRef, type ChangeEvent, type FocusEventHandler } from 'react'
import styles from './Field.module.scss'

interface FieldProps {
    label: string
    value: string
    name: string
    type?: string
    inputMode?: 'none' | 'text' | 'decimal' | 'numeric' | 'tel' | 'search' | 'email' | 'url'
    onChange: (value: string) => void
    onBlur?: FocusEventHandler<HTMLInputElement>
    onFocus?: FocusEventHandler<HTMLInputElement>
    isDisabled?: boolean
    isReadOnly?: boolean
    className?: string
    error?: string
    isInvalid?: boolean
    compact?: boolean
    maskOwned?: boolean
    /** `plain` — подпись сверху, поле без рамки (калькулятор Private). */
    variant?: 'default' | 'plain'
}

function valueProps(
    maskOwned: boolean,
    value: string,
    onChange: (value: string) => void
) {
    if (maskOwned) return {}
    return {
        value,
        onChange: (event: ChangeEvent<HTMLInputElement>) => onChange(event.target.value)
    }
}

const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
    {
        label,
        value,
        name,
        type,
        inputMode,
        onChange,
        onBlur,
        onFocus,
        isDisabled,
        isReadOnly,
        className,
        error,
        isInvalid,
        maskOwned = false,
        variant = 'default'
    },
    ref
) {
    if (variant === 'plain') {
        return (
            <label className={`${styles.plain} ${className ? className : ''}`}>
                <span className={styles.plainLabel}>{label}</span>
                <input
                    ref={ref}
                    type={type ? type : 'text'}
                    inputMode={inputMode}
                    disabled={!!isDisabled}
                    readOnly={!!isReadOnly}
                    {...valueProps(maskOwned, value, onChange)}
                    name={name}
                    onBlur={onBlur}
                    onFocus={onFocus}
                    className={styles.plainField}
                    aria-label={label}
                    aria-invalid={isInvalid || error ? true : undefined}
                />
            </label>
        )
    }

    return (
        <label className={`${styles.input} ${className ? className : ''}`}>
            <input
                ref={ref}
                type={type ? type : 'text'}
                inputMode={inputMode}
                disabled={!!isDisabled}
                readOnly={!!isReadOnly}
                {...valueProps(maskOwned, value, onChange)}
                name={name}
                onBlur={onBlur}
                onFocus={onFocus}
                className={styles.inputField}
                placeholder={label}
                aria-invalid={isInvalid || error ? true : undefined}
            />
            <span className={styles.inputLabel}>{label}</span>
        </label>
    )
})

export default Field
