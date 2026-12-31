function splitHref(href: string) {
    const index = href.search(/[?#]/)
    if (index === -1) return { pathname: href, suffix: '' }
    return { pathname: href.slice(0, index), suffix: href.slice(index) }
}

export function isInternalPath(href: string) {
    return href.startsWith('/') && !href.startsWith('//')
}

function isFilePath(pathname: string) {
    const lastSegment = pathname.slice(pathname.lastIndexOf('/') + 1)
    return lastSegment.includes('.')
}

/** Приводит внутренний путь страницы к виду со слэшем на конце: /contacts → /contacts/. */
export function withTrailingSlash(href: string) {
    if (!isInternalPath(href)) return href
    const { pathname, suffix } = splitHref(href)
    if (pathname.endsWith('/') || isFilePath(pathname)) return href
    return `${pathname}/${suffix}`
}

export function withoutTrailingSlash(pathname: string) {
    return pathname.length > 1 ? pathname.replace(/\/+$/, '') || '/' : pathname
}

/** Страницы, которые на общем домене с Bitrix отдаёт Next. */
export function isNextPagePath(href: string) {
    if (!isInternalPath(href)) return false
    const pathname = withoutTrailingSlash(splitHref(href).pathname)
    return pathname === '/private-banking' || /^\/partners\/[^/]+$/.test(pathname)
}

export function isBitrixPath(href: string) {
    return isInternalPath(href) && !isNextPagePath(href)
}
