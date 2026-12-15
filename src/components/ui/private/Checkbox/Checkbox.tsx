'use client'

import type { InputHTMLAttributes, ReactNode } from 'react'
import styles from './Checkbox.module.scss'

type Props = {
    checked: boolean
    onChange: (checked: boolean) => void
    name?: string
    disabled?: boolean
    error?: boolean
    children?: ReactNode
    className?: string
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'checked' | 'onChange' | 'children'>

export default function Checkbox({
    checked,
    onChange,
    name,
    disabled = false,
    error = false,
    children,
    className = '',
    ...rest
}: Props) {
    const rootClass = [
        styles.root,
        checked && styles.checked,
        disabled && styles.disabled,
        error && !checked && styles.error,
        className
    ]
        .filter(Boolean)
        .join(' ')

    return (
        <label className={rootClass}>
            <input
                {...rest}
                className={styles.input}
                type="checkbox"
                name={name}
                checked={checked}
                disabled={disabled}
                onChange={(event) => onChange(event.target.checked)}
            />
            <span
                className={styles.box}
                aria-hidden
            />
            {children ? <span className={styles.label}>{children}</span> : null}
        </label>
    )
}
