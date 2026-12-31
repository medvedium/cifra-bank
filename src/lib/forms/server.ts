import { getBitrixOrigin } from '@/lib/forms/bitrix'

const UNAVAILABLE = 'Отправка формы временно недоступна. Пожалуйста, попробуйте позже.'

type FormsBackend = { mode: 'mock' } | { mode: 'bitrix'; origin: string } | { mode: 'off' }

/**
 * BITRIX_ORIGIN включает отправку в Bitrix.
 * Заглушки работают в разработке или при явном FORMS_API_MODE=mock.
 */
export function getFormsBackend(): FormsBackend {
    if (process.env.FORMS_API_MODE === 'mock') return { mode: 'mock' }
    const origin = getBitrixOrigin()
    if (origin) return { mode: 'bitrix', origin }
    if (process.env.NODE_ENV !== 'production') return { mode: 'mock' }
    return { mode: 'off' }
}

function isSameOrigin(request: Request) {
    const origin = request.headers.get('origin')
    if (!origin) return true
    const host = request.headers.get('host') ?? new URL(request.url).host
    try {
        return new URL(origin).host === host
    } catch {
        return false
    }
}

export async function handleFormRequest(
    request: Request,
    handlers: {
        mock: (body: Record<string, string>) => Promise<Response> | Response
        bitrix: (origin: string, body: unknown) => Promise<Response>
    }
) {
    if (!isSameOrigin(request)) {
        return Response.json({ status: 'error', error: UNAVAILABLE }, { status: 403 })
    }

    let body: unknown
    try {
        body = await request.json()
    } catch {
        return Response.json({ status: 'error', error: 'Некорректный запрос' }, { status: 400 })
    }

    const backend = getFormsBackend()
    if (backend.mode === 'bitrix') return handlers.bitrix(backend.origin, body)
    if (backend.mode === 'mock') {
        const payload = body && typeof body === 'object' ? (body as Record<string, string>) : {}
        return handlers.mock(payload)
    }
    return Response.json({ status: 'error', error: UNAVAILABLE }, { status: 503 })
}
