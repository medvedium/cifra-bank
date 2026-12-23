import type { ReactNode } from 'react'
import SiteShell from '@/components/layout/SiteShell'
import CookieNotice from '@/components/features/CookieNotice'
import { getCookieNoticeContent } from '@/lib/content/loader'

export default async function CorporateLayout({ children }: { children: ReactNode }) {
    const cookies = await getCookieNoticeContent()

    return (
        <>
            <SiteShell audience="corporate">{children}</SiteShell>
            <CookieNotice content={cookies} />
        </>
    )
}
