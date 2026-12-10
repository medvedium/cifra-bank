import { NextResponse } from 'next/server'
import type { FormApiResponse } from '@/lib/forms/types'

const STUB_CODE = '123456'

export async function POST(request: Request) {
    const body = (await request.json().catch(() => null)) as {
        phone?: string
        sms?: string
    } | null
    const mock = new URL(request.url).searchParams.get('mock')

    const response: FormApiResponse =
        mock === 'codewrong' || mock === 'noattempts' || mock === 'codeexpired' || mock === 'error'
            ? { status: 'error', code: mock, error: mock === 'codewrong' ? 'Неверный код' : 'Не удалось проверить код' }
            : body?.sms === STUB_CODE ? { status: 'ok' } : { status: 'error', code: 'codewrong', error: 'Неверный код' }
    return NextResponse.json(response)
}
