'use client'

import Link from '@/components/ui/SiteLink'
import { FormProvider, useForm, useWatch, type Path, type SubmitHandler } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { z } from 'zod'
import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import type { FormContent, FormId, FormValues as FormApiValues } from '@/lib/forms/types'
import { formRegistry } from '@/lib/forms/registry'
import FormField, { type FormInput } from '@/components/forms/FormField'
import FormCheckbox, { type FormCheckboxKit } from '@/components/forms/FormCheckbox'
import FormResult from '@/components/forms/FormResult'
import FormPending from '@/components/forms/FormPending'
import FormSms from '@/components/forms/FormSms'
import DefaultButton from '@/components/ui/Button'
import { formClient } from '@/lib/forms/client'
import type { FormApiResponse } from '@/lib/forms/api'
import {
    getFieldMask,
    readStringField,
    resolvePendingView,
    resolveResultView,
    resolveSmsCopy,
    resultKindFromResponse
} from '@/lib/forms/result'
import type {
    FormAdditionalStepKit,
    FormButtonKit,
    FormPendingKit,
    FormResultKit,
    FormSmsKit
} from '@/components/forms/kit'
import { useFormSession } from '@/lib/stores/formSessionStore'

type FormValues = z.infer<(typeof formRegistry)[FormId]['schema']>

function getCurrentTime() {
    return Date.now()
}

type FormClassNames = {
    form?: string
    fields?: string
    consents?: string
    consentLink?: string
    submit?: string
}

type FormProps = {
    formId: FormId
    propsForm: FormContent
    Field?: FormInput
    Checkbox?: FormCheckboxKit
    Button?: FormButtonKit
    Result?: FormResultKit
    Pending?: FormPendingKit
    Sms?: FormSmsKit
    AdditionalStep?: FormAdditionalStepKit
    submitIcon?: ReactNode
    classNames?: FormClassNames
}

export default function Form({
    formId,
    propsForm,
    Field,
    Checkbox,
    Button = DefaultButton,
    Result = FormResult,
    Pending = FormPending,
    Sms = FormSms,
    AdditionalStep,
    submitIcon,
    classNames
}: FormProps) {
    const def = formRegistry[formId]
    const sessionId = useId()
    const validationSchema = useMemo(
        () =>
            def.schema.superRefine((values, context) => {
                for (const consent of propsForm.consents) {
                    if (consent.required && (values as FormApiValues)[consent.name] !== true) {
                        context.addIssue({
                            code: 'custom',
                            path: [consent.name],
                            message: consent.requiredMessage ?? 'Необходимо согласиться с условиями'
                        })
                    }
                }
            }),
        [def.schema, propsForm.consents]
    )
    const defaultValues = useMemo(() => {
        const values: FormApiValues = { ...def.defaultValues }
        for (const consent of propsForm.consents) {
            if (consent.defaultChecked !== undefined) {
                values[consent.name] = consent.defaultChecked
            } else if (values[consent.name] === undefined) {
                values[consent.name] = false
            }
        }
        return values as FormValues
    }, [def.defaultValues, propsForm.consents])
    const form = useForm<FormValues>({
        resolver: zodResolver(validationSchema),
        defaultValues
    })

    const [code, setCode] = useState('')
    const [timerNow, setTimerNow] = useState(0)
    const [phoneBackup, setPhoneBackup] = useState('')
    const requestId = useRef(0)
    const pendingRef = useRef(false)

    const session = useFormSession((s) => s.sessions[sessionId])
    const ensureSession = useFormSession((s) => s.ensureSession)
    const removeSession = useFormSession((s) => s.removeSession)
    const startSms = useFormSession((s) => s.startSms)
    const setPending = useFormSession((s) => s.setPending)
    const setError = useFormSession((s) => s.setError)
    const reset = useFormSession((s) => s.reset)
    const setSmsView = useFormSession((s) => s.setSmsView)
    const setStep = useFormSession((s) => s.setStep)
    const setAttempts = useFormSession((s) => s.setAttempts)
    const blockSms = useFormSession((s) => s.blockSms)
    const showResult = useFormSession((s) => s.showResult)

    const pending = Boolean(session?.pending)
    const phoneField = def.phoneField ?? 'tel'
    const attempts = session?.attempts ?? 0
    const maxAttempts = session?.maxAttempts ?? 3
    const secondsLeft = session?.step === 'sms' && session.resendAt
        ? Math.max(0, Math.ceil((session.resendAt - timerNow) / 1000))
        : 0
    const codeExpired = Boolean(session?.step === 'sms' && session.expiresAt && timerNow >= session.expiresAt)
    const codeBlocked = Boolean(session?.smsBlocked || attempts >= maxAttempts || codeExpired)
    const canResend = codeBlocked && secondsLeft === 0
    const pendingView = resolvePendingView(propsForm.pending)
    const smsCopy = resolveSmsCopy(propsForm.sms)
    const watchedPhone = useWatch({ control: form.control, name: phoneField as Path<FormValues> })
    const phone = typeof watchedPhone === 'string' ? watchedPhone : ''

    useEffect(() => {
        ensureSession(sessionId)
        return () => {
            requestId.current += 1
            pendingRef.current = false
            removeSession(sessionId)
        }
    }, [ensureSession, removeSession, sessionId])

    useEffect(() => {
        if (def.sms) void formClient.openSession()
    }, [def.sms])

    useEffect(() => {
        if (session?.step !== 'sms') return
        const id = setInterval(() => setTimerNow(getCurrentTime()), 1000)
        return () => clearInterval(id)
    }, [session?.step, session?.resendAt, session?.expiresAt])

    const resetFlow = useCallback(() => {
        requestId.current += 1
        pendingRef.current = false
        form.reset(defaultValues)
        setCode('')
        setPhoneBackup('')
        reset(sessionId)
    }, [defaultValues, form, reset, sessionId])

    useEffect(() => {
        if (pending || (session?.step !== 'sms' && session?.step !== 'result')) return
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') resetFlow()
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [pending, resetFlow, session?.step])

    const beginRequest = () => {
        if (pendingRef.current) return null
        pendingRef.current = true
        const id = ++requestId.current
        setPending(sessionId, true)
        setError(sessionId, null)
        return id
    }

    const finishRequest = (id: number) => {
        if (requestId.current !== id) return
        pendingRef.current = false
        setPending(sessionId, false)
    }

    const isCurrentRequest = (id: number) => requestId.current === id

    const applySubmitResult = (response: FormApiResponse) => {
        const kind = resultKindFromResponse(response)
        showResult(sessionId, {
            kind,
            view: resolveResultView(kind, response.result, propsForm.result?.[kind])
        })
    }

    const openSmsStep = (response: {resendAt?: number; expiresAt?: number; maxAttempts?: number}) => {
        const resendAt = response.resendAt ?? 0
        const expiresAt = response.expiresAt ?? 0
        setCode('')
        setTimerNow(getCurrentTime())
        startSms(sessionId, { resendAt, expiresAt, maxAttempts: response.maxAttempts })
    }

    const submitApplication = async (fields: FormApiValues, id: number) => {
        const submitted = await formClient.submit(def.sms ? { formId, fields, code } : { formId, fields })
        if (isCurrentRequest(id)) applySubmitResult(submitted)
    }

    const confirmCode = async () => {
        if (codeBlocked || (session?.expiresAt && session.expiresAt <= timerNow) || code.length !== 6) return
        const id = beginRequest()
        if (id === null) return
        try {
            const values = form.getValues()
            const checked = await formClient.checkSms({
                formId,
                phone: readStringField(values, phoneField),
                code
            })
            if (!isCurrentRequest(id)) return
            if (checked.status === 'error') {
                if (checked.code === 'codewrong') {
                    setAttempts(sessionId, checked.attempts ?? attempts + 1, checked.maxAttempts)
                }
                if (checked.code === 'noattempts' || checked.code === 'codeexpired') blockSms(sessionId)
                setError(sessionId, checked.error)
                return
            }
            if (AdditionalStep) {
                setError(sessionId, null)
                setStep(sessionId, 'additional')
                return
            }
            await submitApplication(values, id)
        } catch {
            if (isCurrentRequest(id)) setError(sessionId, 'Не удалось проверить код. Попробуйте ещё раз.')
        } finally {
            finishRequest(id)
        }
    }

    const onSubmit: SubmitHandler<FormValues> = async (values) => {
        const id = beginRequest()
        if (id === null) return
        try {
            if (def.sms) {
                const sms = await formClient.presendSms({
                    formId,
                    phone: readStringField(values, phoneField)
                })
                if (!isCurrentRequest(id)) return
                if (sms.status === 'error') {
                    setError(sessionId, sms.error)
                    return
                }
                openSmsStep(sms)
                return
            }
            await submitApplication(values, id)
        } catch {
            if (isCurrentRequest(id)) {
                if (def.sms) setError(sessionId, 'Не удалось отправить код. Попробуйте ещё раз.')
                else applySubmitResult({ status: 'error', error: 'Не удалось отправить заявку' })
            }
        } finally {
            finishRequest(id)
        }
    }

    const submitNewPhone = async () => {
        setError(sessionId, null)
        const isPhoneValid = await form.trigger(phoneField as Path<FormValues>)
        if (!isPhoneValid) return
        const id = beginRequest()
        if (id === null) return
        try {
            const res = await formClient.sendSms({
                formId,
                phone: readStringField(form.getValues(), phoneField)
            })
            if (!isCurrentRequest(id)) return
            if (res.status === 'error') {
                setError(sessionId, res.error)
                return
            }
            openSmsStep(res)
        } catch {
            if (isCurrentRequest(id)) setError(sessionId, 'Не удалось отправить код. Попробуйте ещё раз.')
        } finally {
            finishRequest(id)
        }
    }

    const submitAdditionalStep = async (additionalFields: FormApiValues) => {
        const id = beginRequest()
        if (id === null) return
        try {
            await submitApplication({ ...form.getValues(), ...additionalFields }, id)
        } catch {
            if (isCurrentRequest(id)) applySubmitResult({ status: 'error', error: 'Не удалось отправить заявку' })
        } finally {
            finishRequest(id)
        }
    }

    return (
        <FormProvider {...form}>
            {session?.step === 'fields' || session?.step === 'sms' || !session ? (
                <form
                    className={classNames?.form}
                    onSubmit={(event) => {
                        void form.handleSubmit(onSubmit)(event)
                    }}
                    noValidate
                    aria-hidden={session?.step === 'sms' || undefined}
                    aria-busy={pending || undefined}
                >
                    <div className={classNames?.fields}>
                        {propsForm.fields.map((field) => (
                            <FormField
                                key={field.name}
                                name={field.name}
                                label={field.label}
                                type={field.type}
                                mask={getFieldMask(def.masks, field.name)}
                                Field={Field}
                            />
                        ))}
                    </div>

                    <div className={classNames?.consents}>
                        {propsForm.consents.map((consent) => (
                            <FormCheckbox
                                key={consent.name}
                                name={consent.name}
                                required={consent.required}
                                Checkbox={Checkbox}
                            >
                                {consent.parts.map((part, index) =>
                                    part.href ? (
                                        <Link
                                            key={`${consent.name}-${index}`}
                                            className={classNames?.consentLink}
                                            href={part.href}
                                            onClick={(event) => event.stopPropagation()}
                                        >
                                            {part.text}
                                        </Link>
                                    ) : (
                                        <span key={`${consent.name}-${index}`}>{part.text}</span>
                                    )
                                )}
                            </FormCheckbox>
                        ))}
                    </div>

                    {session?.error ? <p role="alert">{session.error}</p> : null}

                    <div className={classNames?.submit}>
                        <Button
                            type="submit"
                            disabled={pending}
                            loading={pending && session?.step === 'fields'}
                        >
                            {propsForm.submitLabel}
                            {submitIcon}
                        </Button>
                    </div>
                </form>
            ) : null}

            {session?.step === 'additional' && AdditionalStep ? (
                <AdditionalStep
                    initialFields={form.getValues()}
                    pending={pending}
                    onSubmit={submitAdditionalStep}
                    Button={Button}
                />
            ) : null}

            {session?.step === 'sms' ? (
                <Sms
                    copy={smsCopy}
                    phone={phone}
                    phoneField={phoneField}
                    code={code}
                    onCodeChange={setCode}
                    secondsLeft={secondsLeft}
                    codeBlocked={codeBlocked}
                    canResend={canResend}
                    error={session.error}
                    pending={pending}
                    smsView={session.smsView}
                    Field={Field}
                    Button={Button}
                    onConfirm={confirmCode}
                    onResend={submitNewPhone}
                    onChangePhone={() => {
                        setPhoneBackup(readStringField(form.getValues(), phoneField))
                        setError(sessionId, null)
                        setSmsView(sessionId, 'changePhone')
                    }}
                    onCancelChangePhone={() => {
                        form.setValue(phoneField as Path<FormValues>, phoneBackup, { shouldValidate: false })
                        form.clearErrors(phoneField as Path<FormValues>)
                        setError(sessionId, null)
                        setSmsView(sessionId, 'code')
                    }}
                    onSubmitNewPhone={submitNewPhone}
                    onClose={resetFlow}
                />
            ) : null}

            {pending ? <Pending view={pendingView} /> : null}

            {session?.step === 'result' && session.result && session.resultView ? (
                <Result
                    kind={session.result}
                    view={session.resultView}
                    Button={Button}
                    onClose={resetFlow}
                    onRetry={resetFlow}
                />
            ) : null}
        </FormProvider>
    )
}
