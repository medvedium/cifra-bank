import { NextResponse } from 'next/server'
import type { FormApiResponse } from '@/lib/forms/types'

export async function POST(request: Request) {
    const mock = new URL(request.url).searchParams.get('mock')
    const response: FormApiResponse = mock === 'resend' || mock === 'smstime' || mock === 'error'
        ? { status: 'error', code: mock, error: 'Не удалось подготовить отправку кода' }
        : { status: 'ok' }
    return NextResponse.json(response)
}