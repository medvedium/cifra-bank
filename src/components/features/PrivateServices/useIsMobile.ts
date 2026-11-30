'use client'

import { useSyncExternalStore } from 'react'

const MOBILE_QUERY = '(max-width: 990.98px)'

function subscribeMobile(onChange: () => void) {
    const mql = window.matchMedia(MOBILE_QUERY)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
}

export function useIsMobile() {
    return useSyncExternalStore(
        subscribeMobile,
        () => window.matchMedia(MOBILE_QUERY).matches,
        () => false
    )
}
