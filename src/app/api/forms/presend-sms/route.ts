import { presendSms, wait } from '@/lib/forms/mockSms'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
    const body = await request.json()
    await wait()
    const result = presendSms(body.phone)
    return NextResponse.json(result)
}