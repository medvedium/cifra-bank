import { checkSms, wait } from '@/lib/forms/mockSms'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
    const body = await request.json()
    await wait()
    const result = checkSms(body.phone, body.code)
    return NextResponse.json(result)
}
