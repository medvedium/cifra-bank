import type { ReactNode } from 'react'
import HeaderPrivate from '@/components/layout/HeaderPrivate'
import FooterPrivate from '@/components/layout/FooterPrivate'
import { getPrivateBankingPage } from '@/lib/content/loader'

export default async function PrivateLayout({ children }: { children: ReactNode }) {
    const page = await getPrivateBankingPage()

    return (
        <>
            <HeaderPrivate menuItems={page.anchors} />
            <main
                className="main"
                data-palette="private"
            >
                {children}
            </main>
            <FooterPrivate />
        </>
    )
}
