'use client'

import { useSyncExternalStore } from 'react'

/** Совпадает с `@include until(lg)` в `_breakpoints.scss` (`lg: 992px`). */
export const BELOW_LG_QUERY = '(max-width: 991.98px)'

function subscribeQuery(query: string, onChange: () => void) {
    const mql = window.matchMedia(query)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
}

/** SSR-safe `matchMedia`. На сервере возвращает `ssrValue` (по умолчанию `false`). */
export function useMediaQuery(query: string, ssrValue = false) {
    return useSyncExternalStore(
        (onChange) => subscribeQuery(query, onChange),
        () => window.matchMedia(query).matches,
        () => ssrValue
    )
}

/** Viewport уже `lg` (desktop Private / deposits). */
export function useIsBelowLg() {
    return useMediaQuery(BELOW_LG_QUERY)
}

/** Алиас `useIsBelowLg` — «мобильный» layout Private-секций. */
export function useIsMobile() {
    return useIsBelowLg()
}

function subscribeNoop() {
    return () => {}
}

/** Client-only gate for portals / document access (SSR-safe). */
export function useIsClient() {
    return useSyncExternalStore(subscribeNoop, () => true, () => false)
}
