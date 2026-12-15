import { NextResponse } from 'next/server'
import { submitForm, wait } from '@/lib/forms/mockSms'

export async function POST(
    request: Request,
    {params}: {params: Promise<{formId: string}>}
) {
    await params
    await wait()
    const mockError = new URL(request.url).searchParams.get('mock') === 'error'
    return NextResponse.json(submitForm({ mockError }))
}