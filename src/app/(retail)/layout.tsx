import type { ReactNode } from 'react'
import SiteShell from '@/components/layout/SiteShell'
import { getCookieNoticeContent } from '@/lib/content/loader'
import CookieNotice from '@/components/features/CookieNotice'

export default async function RetailLayout({ children }: { children: ReactNode }) {
    const cookies = await getCookieNoticeContent()

    return (
        <>
            <SiteShell audience="retail">{children}</SiteShell>
            <CookieNotice content={cookies} />
        </>
    )
}
