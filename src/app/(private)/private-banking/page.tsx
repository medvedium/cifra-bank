import { Metadata } from 'next'
import { buildPageMetadata } from '@/lib/seo/metadata'
import { getPrivateBankingPage } from '@/lib/content/loader'
import Link from 'next/link'
import HeroPrivate from '@/components/features/HeroPrivate'
import PrivateServices from '@/components/features/PrivateServices'
import PrivateDeposits from '@/components/features/PrivateDeposits'
import PrivateOffers from '@/components/features/PrivateOffers'
import PrivateCards from '@/components/features/PrivateCards'

export async function generateMetadata(): Promise<Metadata> {
    const page = await getPrivateBankingPage()
    return buildPageMetadata(page.seo, page.slug)
}

export default async function Home() {
    const page = await getPrivateBankingPage()

    return (
        <>
            <HeroPrivate
                data-header="overlay"
                heroItem={page.hero}
            />
            <section
                className="section"
                id={page.services.id}
            >
                <PrivateServices data={page.services} />
            </section>
            <section
                className="section"
                id={page.deposits.id}
            >
                <div className="container">
                    <PrivateDeposits content={page.deposits} />
                </div>
            </section>
            <section
                className="section"
                id={page.offers.id}
            >
                <div className="container">
                    <PrivateOffers content={page.offers} />
                </div>
            </section>
            <section className="section" id={page.cards.id}>
                <div className="container">
                    <PrivateCards content={page.cards} />
                </div>
            </section>
            <section className="section">
                <div className="container">
                    <h2 className="section-title">Партнеры Lifestyle</h2>
                    <ul>
                        {page.partners.map((partner) => (
                            <li key={partner.slug}>
                                <Link
                                    style={{ color: 'var(--color-foreground)' }}
                                    href={`/partners/${partner.slug}`}
                                >
                                    {partner.title}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>
            <section className="section">
                <div className="container">
                    <h2 className="section-title">Баннер</h2>
                </div>
            </section>
            <section className="section" id="request">
                <div className="container">
                    <h2 className="section-title">Получить консультацию</h2>
                </div>
            </section>
            <section className="section">
                <div className="container">
                    <h2 className="section-title">Полезно знать</h2>
                </div>
            </section>
            <section className="section">
                <div className="container">
                    <h2 className="section-title">Документы</h2>
                </div>
            </section>
        </>
    )
}
