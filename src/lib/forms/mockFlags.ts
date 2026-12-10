export function isMockErrorEnabled(): boolean {
    if (typeof window === 'undefined') return false
    return new URLSearchParams(window.location.search).get('mock') === 'error'
}

export type MockOperation = 'presendSms' | 'sendSms' | 'checkSms' | 'submit'

const flags: Record<MockOperation, string> = {
    presendSms: 'mockPresendSms',
    sendSms: 'mockSendSms',
    checkSms: 'mockCheckSms',
    submit: 'mockSubmit'
}

const values: Record<MockOperation, string[]> = {
    presendSms: ['resend', 'smstime', 'error'],
    sendSms: ['resend', 'smstime', 'error'],
    checkSms: ['codewrong', 'noattempts', 'codeexpired', 'error'],
    submit: ['error']
}

export function withMockQuery(path: string, operation: MockOperation = 'submit'): string {
    if (typeof window === 'undefined') return path
    const params = new URLSearchParams(window.location.search)
    const value = params.get(flags[operation]) ?? (operation === 'submit' && isMockErrorEnabled() ? 'error' : null)
    if (!value || !values[operation].includes(value)) return path
    const url = new URL(path, window.location.origin)
    url.searchParams.set('mock', value)
    return `${url.pathname}${url.search}`
}