import { bitrixOpenSession } from '@/lib/forms/bitrix'
import { handleFormRequest } from '@/lib/forms/server'

export async function POST(request: Request) {
    return handleFormRequest(request, {
        mock: () => Response.json({ status: 'ok' }),
        bitrix: (origin) => bitrixOpenSession(origin, request)
    })
}
