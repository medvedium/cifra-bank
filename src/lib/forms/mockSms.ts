import sms from '../../../content/common/sms.json'
import type { FormApiResponse } from '@/lib/forms/api'

type SmsRecord = {
  sendAt: number
  expiresAt: number
  attempts: number
}

const records: Map<string, SmsRecord> =
    (globalThis as typeof globalThis & {__formSmsRecords?: Map<string, SmsRecord>}).__formSmsRecords ??
    new Map()

;(globalThis as typeof globalThis & {__formSmsRecords?: Map<string, SmsRecord>}).__formSmsRecords = records

const STUB_CODE = '123456'

export function wait(ms = 500) {
    return new Promise<void>((resolve) => {
        setTimeout(resolve, ms)
    })
}

export function presendSms(phone: string): FormApiResponse {
  const digits = phone.replace(/\D/g, '')

  if (!digits) {
    return { status: 'error', code: 'phoneempty', error: sms.sms_errors_phoneempty }
  }

  if (digits.length !== 11 || !digits.startsWith('7')) {
    return { status: 'error', code: 'phoneformat', error: sms.sms_errors_phoneformat }
  }

  const now = Date.now()
  const resendAt = now + Number(sms.sms_resend_limit) * 1000
  const expiresAt = now + Number(sms.sms_try_limit) * 1000

  records.set(digits, {
    sendAt: now,
    expiresAt,
    attempts: 0
  })

  return { status: 'ok', resendAt, expiresAt, maxAttempts: Number(sms.sms_try_count) }
}

export function sendSms(phone: string): FormApiResponse {
    const digits = phone.replace(/\D/g, '')

    if (!digits) {
        return { status: 'error', code: 'phoneempty', error: sms.sms_errors_phoneempty }
    }

    if (digits.length !== 11 || !digits.startsWith('7')) {
        return { status: 'error', code: 'phoneformat', error: sms.sms_errors_phoneformat }
    }

    const existing = records.get(digits)
    const now = Date.now()
    const wait = Number(sms.sms_resend_limit) * 1000

    if (existing && now - existing.sendAt < wait) {
        return { status: 'error', code: 'resend', error: sms.sms_errors_resend }
    }

    const resendAt = now + Number(sms.sms_resend_limit) * 1000
    const expiresAt = now + Number(sms.sms_try_limit) * 1000

    records.set(digits, {
        sendAt: now,
        expiresAt,
        attempts: 0
    })

    return { status: 'ok', resendAt, expiresAt, maxAttempts: Number(sms.sms_try_count) }
}

export function checkSms(phone: string, code: string): FormApiResponse {
    const digits = phone.replace(/\D/g, '')

    if (!digits) {
        return { status: 'error', code: 'phoneempty', error: sms.sms_errors_phoneempty }
    }

    if (digits.length !== 11 || !digits.startsWith('7')) {
        return { status: 'error', code: 'phoneformat', error: sms.sms_errors_phoneformat }
    }

    const existing = records.get(digits)
    if (!existing) {
        return { status: 'error', code: 'norequest', error: sms.sms_errors_norequest }
    }

    const now = Date.now()
    if (now >= existing.expiresAt) {
        return { status: 'error', code: 'codeexpired', error: sms.sms_errors_codeexpired }
    }

    if (existing.attempts >= Number(sms.sms_try_count)) {
        return {
            status: 'error',
            code: 'noattempts',
            error: sms.sms_errors_noattempts,
            attempts: existing.attempts,
            maxAttempts: Number(sms.sms_try_count)
        }
    }

    if (code !== STUB_CODE) {
        records.set(digits, {
            ...existing,
            attempts: existing.attempts + 1
        })
        const attempts = existing.attempts + 1
        return {
            status: 'error',
            code: 'codewrong',
            error: sms.sms_errors_codewrong,
            attempts,
            maxAttempts: Number(sms.sms_try_count)
        }
    }

    records.delete(digits)
    return {status: 'ok'}
}

export function submitForm(options?: {mockError?: boolean}): FormApiResponse {
    if (options?.mockError) {
        return {
            status: 'error',
            error: 'Не удалось отправить заявку'
        }
    }

    return { status: 'ok' }
}