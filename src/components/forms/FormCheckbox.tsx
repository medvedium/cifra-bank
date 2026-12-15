'use client'

import type { ComponentType, ReactNode } from 'react'
import { Controller, useFormContext } from 'react-hook-form'

function NativeCheckbox({
    name,
    checked,
    onChange,
    required,
    error,
    children
}: {
    name: string
    checked: boolean
    onChange: (checked: boolean) => void
    required?: boolean
    error?: boolean
    children?: ReactNode
}) {
    return (
        <label>
            <input
                type="checkbox"
                name={name}
                checked={checked}
                required={required}
                aria-invalid={error || undefined}
                onChange={(event) => onChange(event.target.checked)}
            />
            {children}
        </label>
    )
}

export type FormCheckboxKit = ComponentType<{
    name: string
    checked: boolean
    onChange: (checked: boolean) => void
    required?: boolean
    error?: boolean
    children?: ReactNode
}>

type FormCheckboxProps = {
    name: string
    required?: boolean
    children?: ReactNode
    Checkbox?: FormCheckboxKit
}

export default function FormCheckbox({ name, required = false, children, Checkbox = NativeCheckbox }: FormCheckboxProps) {
    const { control } = useFormContext()
    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) => (
                <Checkbox
                    name={field.name}
                    checked={Boolean(field.value)}
                    onChange={field.onChange}
                    required={required}
                    error={Boolean(fieldState.error)}
                >
                    {children}
                </Checkbox>
            )}
        />
    )
}