'use client'

import { useEffect, useRef, useState, type ComponentType, type FocusEventHandler, type Ref } from 'react'
import {
    Controller,
    useFormContext,
    type ControllerFieldState,
    type ControllerRenderProps,
    type FieldValues
} from 'react-hook-form'
import { useIMask } from 'react-imask'
import DefaultField from '@/components/ui/Field'

export type FormInputProps = {
    name: string
    label: string
    type?: 'text' | 'tel' | 'email' | 'password'
    value: string
    onChange: (value: string) => void
    onBlur?: FocusEventHandler<HTMLInputElement>
    onFocus?: FocusEventHandler<HTMLInputElement>
    error?: string
    isInvalid?: boolean
    isDisabled?: boolean
    compact?: boolean
    inputMode?: 'none' | 'text' | 'decimal' | 'numeric' | 'tel' | 'search' | 'email' | 'url'
    maskOwned?: boolean
}

export type FormInput = ComponentType<FormInputProps & { ref?: Ref<HTMLInputElement> }>

type FormFieldProps = {
    name: string
    label: string
    type?: 'text' | 'tel' | 'email'
    mask?: 'phone'
    compact?: boolean
    Field?: FormInput
}

const PHONE_MASK = '+{7} (000) 000-00-00'
const PHONE_MASK_PREFIX = '+7 ('

function MaskedKitField({
    Field,
    label,
    type,
    field,
    fieldState,
    compact
}: {
    Field: FormInput
    label: string
    type?: 'text' | 'tel' | 'email'
    field: ControllerRenderProps<FieldValues, string>
    fieldState: ControllerFieldState
    compact?: boolean
}) {
    const inputRef = useRef<HTMLInputElement>(null)
    const [isFocused, setIsFocused] = useState(false)
    const { setValue } = useIMask(
        { mask: PHONE_MASK, lazy: !isFocused && !field.value },
        {
            ref: inputRef,
            onAccept: (next, mask) => {
                const value = mask.unmaskedValue.length > 1 ? next : ''
                if (value !== field.value) field.onChange(value)
            }
        }
    )

    useEffect(() => {
        setValue(typeof field.value === 'string' ? field.value : '')
    }, [field.value, setValue])

    useEffect(() => {
        const input = inputRef.current
        if (!isFocused || field.value || !input) return
        input.setSelectionRange(PHONE_MASK_PREFIX.length, PHONE_MASK_PREFIX.length)
    }, [field.value, isFocused])

    return (
        <Field
            ref={inputRef}
            name={field.name}
            label={label}
            type={type ?? 'tel'}
            value={typeof field.value === 'string' ? field.value : ''}
            onChange={() => {}}
            onBlur={() => {
                field.onBlur()
                setIsFocused(false)
            }}
            onFocus={() => {
                setIsFocused(true)
            }}
            error={fieldState.error?.message}
            compact={compact}
            maskOwned
        />
    )
}

export default function FormField({ name, label, type, mask, compact, Field = DefaultField }: FormFieldProps) {
    const { control } = useFormContext()

    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) =>
                mask === 'phone' ? (
                    <MaskedKitField Field={Field} field={field} fieldState={fieldState} label={label} type={type} compact={compact} />
                ) : (
                    <Field
                        name={field.name}
                        label={label}
                        type={type}
                        value={typeof field.value === 'string' ? field.value : ''}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        error={fieldState.error?.message}
                        compact={compact}
                    />
                )
            }
        />
    )
}
