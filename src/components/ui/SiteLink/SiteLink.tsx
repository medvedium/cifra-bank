'use client'

import Link from 'next/link'
import { createContext, useContext, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { isBitrixPath, withTrailingSlash } from '@/lib/helpers/siteUrl'

const BitrixIntegrationContext = createContext(false)

/** Включает обычные ссылки на страницы Bitrix для вложенного раздела. */
export function BitrixIntegrationProvider({ children }: { children: ReactNode }) {
    return <BitrixIntegrationContext value>{children}</BitrixIntegrationContext>
}

type SiteLinkProps = Omit<ComponentPropsWithoutRef<'a'>, 'href'> & {
    href: string
}

export default function SiteLink({ href, ...props }: SiteLinkProps) {
    const integrated = useContext(BitrixIntegrationContext)

    if (integrated && isBitrixPath(href)) {
        return (
            <a
                {...props}
                href={withTrailingSlash(href)}
            />
        )
    }

    return (
        <Link
            href={href}
            {...props}
        />
    )
}
