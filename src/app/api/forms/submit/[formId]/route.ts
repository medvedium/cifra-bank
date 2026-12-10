import { FormApiResponse } from '@/lib/forms/types'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
    const url = new URL(request.url)
    const forceError = url.searchParams.get('mock') === 'error'

    const response: FormApiResponse = forceError ? { status: 'error', code: 'error', error: 'Что-то пошло не так' } : { status: 'ok' }

    return NextResponse.json(response)
}
