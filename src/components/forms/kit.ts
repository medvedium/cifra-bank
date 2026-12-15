import type { ComponentType, ReactNode } from 'react'
import type { FormPendingView, FormResultKind, FormResultView, FormSmsCopy, FormValues } from '@/lib/forms/types'
import type { FormInput } from '@/components/forms/FormField'

export type FormButtonKit = ComponentType<{
    type?: 'button' | 'submit'
    children: ReactNode
    disabled?: boolean
    loading?: boolean
    className?: string
    href?: string
    onClick?: () => void
}>

export type FormResultProps = {
    kind: FormResultKind
    view: FormResultView
    onClose: () => void
    onRetry: () => void
    Button: FormButtonKit
}

export type FormPendingProps = {
    view: FormPendingView
}

export type FormSmsProps = {
    copy: FormSmsCopy
    phone: string
    phoneField: string
    code: string
    onCodeChange: (value: string) => void
    secondsLeft: number
    codeBlocked: boolean
    canResend: boolean
    error: string | null
    pending: boolean
    smsView: 'code' | 'changePhone'
    onConfirm: () => void
    onResend: () => void
    onChangePhone: () => void
    onCancelChangePhone: () => void
    onSubmitNewPhone: () => void
    onClose: () => void
    Field?: FormInput
    Button: FormButtonKit
}

export type FormAdditionalStepProps = {
    initialFields: FormValues
    pending: boolean
    onSubmit: (fields: FormValues) => void
    Button: FormButtonKit
}

export type FormResultKit = ComponentType<FormResultProps>
export type FormPendingKit = ComponentType<FormPendingProps>
export type FormSmsKit = ComponentType<FormSmsProps>
export type FormAdditionalStepKit = ComponentType<FormAdditionalStepProps>
