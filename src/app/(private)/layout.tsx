import type { ReactNode } from 'react'
import HeaderPrivate from '@/components/layout/private/HeaderPrivate'
import FooterPrivate from '@/components/layout/private/FooterPrivate'
import { getCookieNoticeContent, getPrivateBankingPage } from '@/lib/content/loader'
import CookieNotice from '@/components/features/CookieNotice'

export default async function PrivateLayout({ children }: { children: ReactNode }) {
    const page = await getPrivateBankingPage()
    const cookies = await getCookieNoticeContent()

    return (
        <>
            <HeaderPrivate
                menuItems={page.anchors}
                tone="light"
            />
            <main
                className="main"
                data-palette="private"
            >
                {children}
            </main>
            <FooterPrivate />
            <CookieNotice content={cookies} appearance="private" />
        </>
    )
}
