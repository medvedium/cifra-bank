'use client'

import { useId } from 'react'
import FormDialog from '@/components/forms/FormDialog'
import FormField from '@/components/forms/FormField'
import DefaultField from '@/components/ui/Field'
import { formatSmsTimer, maskSmsPhone } from '@/lib/forms/result'
import type { FormSmsProps } from '@/components/forms/kit'
import styles from './FormSms.module.scss'

export default function FormSms({
    copy,
    phone,
    phoneField,
    code,
    onCodeChange,
    secondsLeft,
    codeBlocked,
    canResend,
    error,
    pending,
    smsView,
    onConfirm,
    onResend,
    onChangePhone,
    onCancelChangePhone,
    onSubmitNewPhone,
    onClose,
    Field = DefaultField,
    Button
}: FormSmsProps) {
    const id = useId()
    const titleId = `form-sms-${id}-${smsView === 'changePhone' ? 'change' : 'code'}`

    return (
        <FormDialog
            kind="sms"
            labelledBy={titleId}
            onClose={onClose}
        >
            {smsView === 'changePhone' ? (
                <div className={styles.root}>
                    <div className={styles.header}>
                        <h2
                            id={titleId}
                            className={styles.title}
                        >
                            {copy.changeTitle}
                        </h2>
                    </div>
                    <div className={styles.phoneField}>
                        <FormField
                            name={phoneField}
                            label={copy.newPhoneLabel}
                            type="tel"
                            mask="phone"
                            compact
                            Field={Field}
                        />
                    </div>
                    {error ? <p className={styles.error} role="alert">{error}</p> : null}
                    <div className={styles.actions}>
                        <div className={styles.cancel}>
                            <button
                                type="button"
                                className={styles.cancelBtn}
                                onClick={onCancelChangePhone}
                            >
                                {copy.cancel}
                            </button>
                        </div>
                        <div className={styles.submitChange}>
                            <Button
                                type="button"
                                disabled={pending}
                                loading={pending}
                                onClick={onSubmitNewPhone}
                            >
                                {copy.change}
                            </Button>
                        </div>
                    </div>
                </div>
            ) : (
                <div className={styles.root}>
                    <div className={styles.header}>
                        <h2
                            id={titleId}
                            className={styles.title}
                        >
                            {copy.title}
                        </h2>
                        <div className={styles.sent}>
                            <p className={styles.sentText}>
                                {copy.sentPrefix} {maskSmsPhone(phone)}.
                            </p>
                            <button
                                type="button"
                                className={styles.textAction}
                                onClick={onChangePhone}
                            >
                                {copy.changeNumber}
                            </button>
                        </div>
                    </div>
                    <div className={styles.row}>
                        <div className={styles.codeRow}>
                            <div className={styles.field}>
                                <Field
                                    name="sms-code"
                                    label={copy.codeLabel}
                                    value={code}
                                    onChange={(value) => onCodeChange(value.replace(/\D/g, '').slice(0, 6))}
                                    isInvalid={Boolean(error)}
                                    inputMode="numeric"
                                    isDisabled={pending || codeBlocked}
                                    compact
                                />
                            </div>
                            {!codeBlocked ? (
                                <div className={styles.confirm}>
                                    <Button
                                        type="button"
                                        disabled={pending || code.length !== 6}
                                        loading={pending}
                                        onClick={onConfirm}
                                    >
                                        {copy.confirm}
                                    </Button>
                                </div>
                            ) : null}
                        </div>
                        {error ? <p className={styles.error} role="alert">{error}</p> : null}
                        {secondsLeft > 0 ? (
                            <p className={styles.hint}>
                                {copy.resendWait} {formatSmsTimer(secondsLeft)}
                            </p>
                        ) : canResend ? (
                            <button
                                type="button"
                                className={styles.textAction}
                                disabled={pending}
                                onClick={onResend}
                            >
                                {copy.resend}
                            </button>
                        ) : null}
                    </div>
                </div>
            )}
        </FormDialog>
    )
}
