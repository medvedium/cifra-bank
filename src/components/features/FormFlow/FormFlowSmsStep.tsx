'use client'

import Button from '@/components/ui/Button'
import Field from '@/components/ui/Field'
import { useFormFlowContext } from './FormFlowContext'

export default function FormFlowSmsStep() {
    const { fields, phoneField, sms, setSms, smsError, flowError, isPending, confirmSms, resendSms, secondsLeft, codeBlocked } = useFormFlowContext()
    const phone = String(fields[phoneField] ?? '')
    const digits = sms.replace(/\D/g, '')

    return (
        <div>
            <p>
                На ваш номер <strong>{phone || '—'}</strong> был отправлен код. Введите его в поле ниже.
            </p>

            <Field
                label="Код из СМС"
                name="sms"
                value={sms}
                inputMode="numeric"
                onChange={setSms}
                isDisabled={isPending || codeBlocked}
            />
            {smsError ? <p role="alert" style={{ color: 'var(--text-red)' }}>{smsError}</p> : null}
            {flowError ? <p role="alert" style={{ color: 'var(--text-red)' }}>{flowError}</p> : null}
            {codeBlocked ? <p>Код больше недействителен. Запросите новый код.</p> : null}

            {!codeBlocked ? (
                <Button type="button" loading={isPending} disabled={isPending || digits.length < 6} onClick={confirmSms}>
                    Подтвердить
                </Button>
            ) : secondsLeft === 0 ? (
                <Button type="button" disabled={isPending} onClick={resendSms}>
                    Отправить код повторно
                </Button>
            ) : null}
            {secondsLeft > 0 ? <p>Отправить повторно через {secondsLeft} с</p> : null}
        </div>
    )
}
