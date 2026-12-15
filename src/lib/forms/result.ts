import type { FormApiResultCopy, FormApiResponse } from '@/lib/forms/api'
import type {
    FormDefinition,
    FormMask,
    FormPendingView,
    FormResultKind,
    FormResultView,
    FormSmsCopy
} from '@/lib/forms/types'

const DEFAULT_PENDING: Required<FormPendingView> = {
    title: 'Подождите',
    description: 'Обрабатываем запрос'
}

export const DEFAULT_SMS_COPY: FormSmsCopy = {
    title: 'Введите код из СМС',
    sentPrefix: 'Код был отправлен на',
    changeNumber: 'Изменить номер',
    codeLabel: 'Код из СМС',
    confirm: 'Подтвердить',
    resendWait: 'Получить новый код можно через',
    resend: 'Получить новый код',
    changeTitle: 'Изменить номер',
    newPhoneLabel: 'Новый номер',
    cancel: 'Отменить',
    change: 'Изменить'
}

const DEFAULT_SUCCESS: FormResultView = {
    title: 'Заявка принята',
    actions: [{ label: 'Закрыть', action: 'close' }]
}

const DEFAULT_ERROR: FormResultView = {
    title: 'Не удалось отправить заявку',
    actions: [{ label: 'Закрыть', action: 'close' }]
}

export function readStringField(values: object, name: string): string {
    if (!(name in values)) return ''
    const value = (values as Record<string, unknown>)[name]
    return typeof value === 'string' ? value : ''
}

export function getFieldMask(
    masks: FormDefinition['masks'],
    name: string
): 'phone' | undefined {
    if (!masks) return undefined
    const mask = (masks as Record<string, FormMask | undefined>)[name]
    return mask === 'phone' ? 'phone' : undefined
}

export function resolvePendingView(fromJson?: FormPendingView): Required<FormPendingView> {
    return {
        title: fromJson?.title ?? DEFAULT_PENDING.title,
        description: fromJson?.description ?? DEFAULT_PENDING.description
    }
}

function withCloseAction(view: FormResultView, buttonLabel?: string): FormResultView {
    if (view.actions?.length) return view
    return {
        ...view,
        actions: [{ label: buttonLabel ?? 'Закрыть', action: 'close' }]
    }
}

export function resolveResultView(
    kind: FormResultKind,
    fromApi?: FormApiResultCopy,
    fromJson?: FormResultView
): FormResultView {
    const fallback = fromJson ?? (kind === 'success' ? DEFAULT_SUCCESS : DEFAULT_ERROR)
    return withCloseAction(
        {
            title: fromApi?.title ?? fallback.title,
            description: fromApi?.description ?? fallback.description,
            informer: fromApi?.informer ?? fallback.informer,
            links: fromApi?.links ?? fallback.links,
            actions: fromApi?.actions ?? fallback.actions,
            html: fromApi?.html ?? fallback.html
        },
        fromApi?.buttonLabel
    )
}

export function resultKindFromResponse(response: FormApiResponse): FormResultKind {
    return response.status === 'ok' ? 'success' : 'error'
}

export function resolveSmsCopy(fromJson?: FormSmsCopy): FormSmsCopy {
    return { ...DEFAULT_SMS_COPY, ...fromJson }
}

export function formatSmsTimer(seconds: number) {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${String(secs).padStart(2, '0')}`
}

export function maskSmsPhone(phone: string) {
    const digits = phone.replace(/\D/g, '')
    const last4 = digits.slice(-4).padStart(4, '0')
    return `+7 XXX XXX ${last4.slice(0, 2)} ${last4.slice(2)}`
}
