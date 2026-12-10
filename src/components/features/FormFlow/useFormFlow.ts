'use client'

import { useEffect, useRef, useState } from 'react'
import { formClient } from '@/lib/forms/client'
import { smsSchema } from '@/lib/forms/schemas/sms'
import type { FormClient, FormId } from '@/lib/forms/types'

export type FormFlowResult = 'success' | 'error' | null

type UseFormFlowOptions = {
    formId: FormId
    client?: FormClient
    phoneField?: string
    smsRequired?: boolean
    hasAdditionalStep?: boolean
    resendDelay?: number
    codeLifetime?: number
    maxAttempts?: number
}

function readPhone(fields: Record<string, FormDataEntryValue>, phoneField: string) {
    return String(fields[phoneField] ?? '')
}

export function useFormFlow({
    formId,
    client = formClient,
    phoneField = 'tel',
    smsRequired = true,
    hasAdditionalStep = false,
    resendDelay = 60,
    codeLifetime = 120,
    maxAttempts = 3
}: UseFormFlowOptions) {
    const [step, setStep] = useState<'fields' | 'sms' | 'additional' | 'result'>('fields')
    const [fields, setFields] = useState<Record<string, FormDataEntryValue>>({})
    const [sms, setSms] = useState('')
    const [smsError, setSmsError] = useState<string | null>(null)
    const [flowError, setFlowError] = useState<string | null>(null)
    const [result, setResult] = useState<FormFlowResult>(null)
    const [isPending, setIsPending] = useState(false)
    const [resendAt, setResendAt] = useState(0)
    const [secondsLeft, setSecondsLeft] = useState(0)
    const [expiresAt, setExpiresAt] = useState(0)
    const [expired, setExpired] = useState(false)
    const [attempts, setAttempts] = useState(0)
    const [serverBlocked, setServerBlocked] = useState(false)
    const codeBlocked = expired || serverBlocked || attempts >= maxAttempts
    const generation = useRef(0)
    const pending = useRef(false)

    useEffect(() => () => { generation.current++ }, [])
    useEffect(() => {
        if (!resendAt || step !== 'sms') return
        const update = () => {
            setSecondsLeft(Math.max(0, Math.ceil((resendAt - Date.now()) / 1000)))
            setExpired(Date.now() >= expiresAt)
        }
        update()
        const timer = setInterval(update, 1000)
        return () => clearInterval(timer)
    }, [resendAt, expiresAt, step])

    function begin() {
        if (pending.current) return null
        pending.current = true
        setIsPending(true)
        return generation.current
    }

    function finish(id: number) {
        if (generation.current === id) {
            pending.current = false
            setIsPending(false)
        }
    }

    async function send(phone: string, id: number) {
        const pre = await client.presendSms({ phone })
        if (generation.current !== id) return false
        if (pre.status !== 'ok') {
            setFlowError(pre.error ?? 'Не удалось подготовить отправку кода')
            return false
        }
        const response = await client.sendSms({ phone })
        if (generation.current !== id) return false
        if (response.status !== 'ok') {
            setFlowError(response.error ?? 'Не удалось отправить код')
            return false
        }
        const now = Date.now()
        setResendAt(now + resendDelay * 1000)
        setExpiresAt(now + codeLifetime * 1000)
        setSecondsLeft(resendDelay)
        setExpired(codeLifetime <= 0)
        setAttempts(0)
        setServerBlocked(false)
        setSms('')
        setSmsError(null)
        return true
    }

    async function submit(nextFields: Record<string, FormDataEntryValue>, id: number) {
        try {
            const response = await client.submit({ formId, fields: nextFields })
            if (generation.current !== id) return
            setResult(response.status === 'ok' ? 'success' : 'error')
            setFlowError(response.status === 'ok' ? null : response.error ?? 'Что-то пошло не так при отправке')
            setStep('result')
        } catch {
            if (generation.current !== id) return
            setResult('error')
            setFlowError('Не удалось получить ответ об отправке заявки')
            setStep('result')
        }
    }

    async function submitFields(nextFields: Record<string, FormDataEntryValue>) {
        if (step !== 'fields') return
        const id = begin()
        if (id === null) return
        setFlowError(null)

        try {
            if (!smsRequired) {
                setFields(nextFields)
                if (hasAdditionalStep) setStep('additional')
                else await submit(nextFields, id)
            } else if (await send(readPhone(nextFields, phoneField), id)) {
                setFields(nextFields)
                setStep('sms')
            }
        } catch {
            if (generation.current === id) setFlowError('Ошибка сети. Попробуйте ещё раз')
        } finally {
            finish(id)
        }
    }

    async function resendSms() {
        if (step !== 'sms' || !codeBlocked || Date.now() < resendAt) return
        const id = begin()
        if (id === null) return
        setFlowError(null)
        try {
            await send(readPhone(fields, phoneField), id)
        } catch {
            if (generation.current === id) setFlowError('Ошибка сети. Попробуйте ещё раз')
        } finally {
            finish(id)
        }
    }

    async function confirmSms() {
        if (step !== 'sms' || codeBlocked || Date.now() >= expiresAt) return
        const id = begin()
        if (id === null) return
        setSmsError(null)
        setFlowError(null)

        try {
            const parsed = smsSchema.safeParse({ sms })
            if (!parsed.success) {
                setSmsError(parsed.error.issues[0]?.message ?? 'Введите 6 цифр кода')
                return
            }

            const phone = readPhone(fields, phoneField)
            const check = await client.checkSms({ phone, sms: parsed.data.sms })
            if (generation.current !== id) return

            if (check.status !== 'ok') {
                setSmsError(check.error ?? 'Неверный код')
                if (check.code === 'codewrong') setAttempts((value) => value + 1)
                if (check.code === 'noattempts' || check.code === 'codeexpired') setServerBlocked(true)
                return
            }

            if (hasAdditionalStep) setStep('additional')
            else await submit(fields, id)
        } catch {
            if (generation.current === id) setFlowError('Ошибка сети. Попробуйте ещё раз')
        } finally {
            finish(id)
        }
    }

    async function submitAdditional(extraFields: Record<string, FormDataEntryValue>) {
        if (step !== 'additional') return
        const id = begin()
        if (id === null) return
        setFlowError(null)
        const nextFields = { ...fields, ...extraFields }
        if (smsRequired) nextFields[phoneField] = fields[phoneField]
        try {
            await submit(nextFields, id)
        } catch {
            if (generation.current === id) setFlowError('Ошибка сети. Попробуйте ещё раз')
        } finally {
            finish(id)
        }
    }

    function reset() {
        generation.current++
        pending.current = false
        setStep('fields')
        setFields({})
        setSms('')
        setSmsError(null)
        setFlowError(null)
        setResult(null)
        setIsPending(false)
        setResendAt(0)
        setSecondsLeft(0)
        setExpiresAt(0)
        setExpired(false)
        setAttempts(0)
        setServerBlocked(false)
    }

    return {
        step,
        fields,
        phoneField,
        sms,
        setSms,
        smsError,
        flowError,
        result,
        isPending,
        secondsLeft,
        codeBlocked,
        submitFields,
        confirmSms,
        resendSms,
        submitAdditional,
        reset
    }
}

export type FormFlowApi = ReturnType<typeof useFormFlow>
