import type {
    FormId,
    FormResultAction,
    FormResultInformer,
    FormResultLink,
    FormValues
} from '@/lib/forms/types'

export type FormApiResultCopy = {
    title?: string
    description?: string
    informer?: FormResultInformer
    links?: FormResultLink[]
    actions?: FormResultAction[]
    /** Full inner HTML instead of title/description/icon. Backend must sanitize. */
    html?: string
    /** Shortcut for a single close button when `actions` is omitted. */
    buttonLabel?: string
}

export type FormApiOk = {
    status: 'ok'
    resendAt?: number
    expiresAt?: number
    maxAttempts?: number
    result?: FormApiResultCopy
}

export type FormApiError = {
    status: 'error'
    code?: string
    error: string
    attempts?: number
    maxAttempts?: number
    result?: FormApiResultCopy
}

export type FormApiResponse = FormApiOk | FormApiError

export type SmsPhonePayload = {
    formId: FormId
    phone: string
}

export type CheckSmsPayload = SmsPhonePayload & {
    code: string
}

export type SubmitFormPayload = {
    formId: FormId
    fields: FormValues
    /** Подтверждённый код из СМС: Bitrix сверяет его повторно при отправке заявки. */
    code?: string
}
