import type { ZodType } from 'zod'

export type FormConsentPart = {
    text: string
    href?: string
}

export type FormConsent = {
    name: string
    required?: boolean
    requiredMessage?: string
    defaultChecked?: boolean
    parts: FormConsentPart[]
}

export type FormField = {
    name: string
    label: string
    mask?: 'phone' | undefined
    type?: 'text' | 'tel' | 'email'
}

export type FormId = 'private-request'

export type FormValues = Record<string, string | boolean>

export type FormResultKind = 'success' | 'error'

export type FormResultInformer = {
    text: string
    tone?: 'info' | 'warning' | 'error'
}

export type FormResultLink = {
    text: string
    href: string
}

export type FormResultAction = {
    label: string
    href?: string
    action?: 'close' | 'retry'
}

export type FormResultView = {
    title: string
    /** Plain text or safe HTML (например, ссылка tel:). */
    description?: string
    informer?: FormResultInformer
    links?: FormResultLink[]
    actions?: FormResultAction[]
    /** CMS/backend markup вместо title/description/icon. Actions остаются снаружи. */
    html?: string
}

export type FormSmsCopy = {
    title: string
    sentPrefix: string
    changeNumber: string
    codeLabel: string
    confirm: string
    resendWait: string
    resend: string
    changeTitle: string
    newPhoneLabel: string
    cancel: string
    change: string
}

export type FormPendingView = {
    title?: string
    description?: string
}

export type FormContent = {
    id: FormId
    submitLabel: string
    fields: FormField[]
    consents: FormConsent[]
    pending?: FormPendingView
    sms?: FormSmsCopy
    result?: {
        success: FormResultView
        error: FormResultView
    }
}

export type FormMask = 'phone' | 'sms'

export type FormDefinition = {
    schema: ZodType<FormValues>
    defaultValues: Partial<FormValues>
    phoneField?: string
    sms: boolean
    masks?: Partial<Record<string, FormMask>>
}
