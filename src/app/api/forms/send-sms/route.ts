import { NextResponse } from 'next/server'
import { bitrixSendSms } from '@/lib/forms/bitrix'
import { sendSms, wait } from '@/lib/forms/mockSms'
import { handleFormRequest } from '@/lib/forms/server'

export async function POST(request: Request) {
    return handleFormRequest(request, {
        mock: async (body) => {
            await wait()
            return NextResponse.json(sendSms(String(body.phone ?? '')))
        },
        bitrix: (origin, body) => bitrixSendSms(origin, request, body)
    })
}
