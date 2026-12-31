import { NextResponse } from 'next/server'
import { bitrixCheckSms } from '@/lib/forms/bitrix'
import { checkSms, wait } from '@/lib/forms/mockSms'
import { handleFormRequest } from '@/lib/forms/server'

export async function POST(request: Request) {
    return handleFormRequest(request, {
        mock: async (body) => {
            await wait()
            return NextResponse.json(checkSms(String(body.phone ?? ''), String(body.code ?? '')))
        },
        bitrix: (origin, body) => bitrixCheckSms(origin, request, body)
    })
}
