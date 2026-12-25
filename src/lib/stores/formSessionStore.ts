import type { FormResultKind, FormResultView } from '@/lib/forms/types'
import { create } from 'zustand'

type FormStep = 'fields' | 'sms' | 'additional' | 'result'
type SmsView = 'code' | 'changePhone'

type FormSession = {
    step: FormStep
    smsView: SmsView
    pending: boolean
    error: string | null
    result: FormResultKind | null
    resultView: FormResultView | null
    resendAt: number | null
    expiresAt: number | null
    attempts: number
    maxAttempts: number
    smsBlocked: boolean
}

export type FormResultPayload = {
    kind: FormResultKind
    view: FormResultView
}

const defaultSession: FormSession = {
    step: 'fields',
    smsView: 'code',
    pending: false,
    error: null,
    result: null,
    resultView: null,
    resendAt: null,
    expiresAt: null,
    attempts: 0,
    maxAttempts: 3,
    smsBlocked: false
}

type FormSessionStore = {
    sessions: Record<string, FormSession>
    ensureSession: (sessionId: string) => void
    removeSession: (sessionId: string) => void
    setStep: (sessionId: string, step: FormStep) => void
    setSmsView: (sessionId: string, smsView: SmsView) => void
    setPending: (sessionId: string, pending: boolean) => void
    setError: (sessionId: string, error: string | null) => void
    setAttempts: (sessionId: string, attempts: number, maxAttempts?: number) => void
    blockSms: (sessionId: string) => void
    startSms: (sessionId: string, timers: { resendAt: number; expiresAt: number; maxAttempts?: number }) => void
    showResult: (sessionId: string, payload: FormResultPayload) => void
    reset: (sessionId: string) => void
}

export const useFormSession = create<FormSessionStore>((set, get) => ({
    sessions: {},
    ensureSession: (sessionId) => {
        if (get().sessions[sessionId]) return
        set((state) => ({
            sessions: { ...state.sessions, [sessionId]: { ...defaultSession } }
        }))
    },
    removeSession: (sessionId) =>
        set((state) => {
            const sessions = { ...state.sessions }
            delete sessions[sessionId]
            return { sessions }
        }),
    setStep: (sessionId, step) =>
        set((state) => {
            const current = state.sessions[sessionId] ?? defaultSession
            return {
                sessions: {
                    ...state.sessions,
                    [sessionId]: { ...current, step }
                }
            }
        }),
    setSmsView: (sessionId, smsView) =>
        set((state) => {
            const current = state.sessions[sessionId] ?? defaultSession
            return {
                sessions: {
                    ...state.sessions,
                    [sessionId]: { ...current, smsView }
                }
            }
        }),
    setPending: (sessionId, pending) =>
        set((state) => {
            const current = state.sessions[sessionId] ?? defaultSession
            return {
                sessions: {
                    ...state.sessions,
                    [sessionId]: { ...current, pending }
                }
            }
        }),
    setError: (sessionId, error) =>
        set((state) => {
            const current = state.sessions[sessionId] ?? defaultSession
            return {
                sessions: {
                    ...state.sessions,
                    [sessionId]: { ...current, error }
                }
            }
        }),
    setAttempts: (sessionId, attempts, maxAttempts) =>
        set((state) => {
            const current = state.sessions[sessionId] ?? defaultSession
            return {
                sessions: {
                    ...state.sessions,
                    [sessionId]: {
                        ...current,
                        attempts,
                        maxAttempts: maxAttempts ?? current.maxAttempts
                    }
                }
            }
        }),
    blockSms: (sessionId) =>
        set((state) => {
            const current = state.sessions[sessionId] ?? defaultSession
            return {
                sessions: {
                    ...state.sessions,
                    [sessionId]: { ...current, smsBlocked: true }
                }
            }
        }),
    startSms: (sessionId, timers) =>
        set((state) => {
            const current = state.sessions[sessionId] ?? defaultSession
            return {
                sessions: {
                    ...state.sessions,
                    [sessionId]: {
                        ...current,
                        step: 'sms',
                        smsView: 'code',
                        pending: false,
                        error: null,
                        resendAt: timers.resendAt,
                        expiresAt: timers.expiresAt,
                        attempts: 0,
                        maxAttempts: timers.maxAttempts ?? defaultSession.maxAttempts,
                        smsBlocked: false
                    }
                }
            }
        }),
    showResult: (sessionId, payload) =>
        set((state) => {
            const current = state.sessions[sessionId] ?? defaultSession
            return {
                sessions: {
                    ...state.sessions,
                    [sessionId]: {
                        ...current,
                        step: 'result',
                        pending: false,
                        error: null,
                        result: payload.kind,
                        resultView: payload.view
                    }
                }
            }
        }),
    reset: (sessionId) =>
        set((state) => {
            return {
                sessions: {
                    ...state.sessions,
                    [sessionId]: { ...defaultSession }
                }
            }
        })
}))
