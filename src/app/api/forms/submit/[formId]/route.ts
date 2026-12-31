import { NextResponse } from 'next/server'
import { bitrixSubmit } from '@/lib/forms/bitrix'
import { submitForm, wait } from '@/lib/forms/mockSms'
import { handleFormRequest } from '@/lib/forms/server'

export async function POST(request: Request, { params }: { params: Promise<{ formId: string }> }) {
    const { formId } = await params
    return handleFormRequest(request, {
        mock: async () => {
            await wait()
            const mockError = new URL(request.url).searchParams.get('mock') === 'error'
            return NextResponse.json(submitForm({ mockError }))
        },
        bitrix: (origin, body) => bitrixSubmit(origin, request, formId, body)
    })
}
