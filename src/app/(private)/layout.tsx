import type { ReactNode } from 'react'
import HeaderPrivate from '@/components/layout/private/HeaderPrivate'
import FooterPrivate from '@/components/layout/private/FooterPrivate'
import { getCookieNoticeContent, getPrivateBankingPage } from '@/lib/content/loader'
import CookieNotice from '@/components/features/CookieNotice'
import AccessibilityMotionConfig from '@/components/features/AccessibilityMode/AccessibilityMotionConfig'
import { BitrixIntegrationProvider } from '@/components/ui/SiteLink'

export default async function PrivateLayout({ children }: { children: ReactNode }) {
    const page = await getPrivateBankingPage()
    const cookies = await getCookieNoticeContent()

    return (
        <BitrixIntegrationProvider>
            <HeaderPrivate
                menuItems={page.anchors}
                tone="light"
            />
            <main
                className="main"
                data-palette="private"
            >
                <AccessibilityMotionConfig>{children}</AccessibilityMotionConfig>
            </main>
            <FooterPrivate />
            <CookieNotice content={cookies} appearance="private" />
        </BitrixIntegrationProvider>
    )
}
