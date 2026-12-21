import { Metadata } from 'next'
import { buildPageMetadata } from '@/lib/seo/metadata'
import { getFormContent, getPrivateBankingPage } from '@/lib/content/loader'
import HeroPrivate from '@/components/features/private/HeroPrivate'
import PrivateServices from '@/components/features/private/PrivateServices'
import PrivateDeposits from '@/components/features/private/PrivateDeposits'
import PrivateOffers from '@/components/features/private/PrivateOffers'
import PrivateCards from '@/components/features/private/PrivateCards'
import PrivatePartners from '@/components/features/private/PrivatePartners'
import PrivateBanner from '@/components/features/private/PrivateBanner'
import PrivateRequest from '@/components/features/private/PrivateRequest'
import PrivateFaq from '@/components/features/private/PrivateFaq'
import DocumentsSection from '@/components/features/DocumentsSection'
import PrivateScrollReveal from '@/components/features/private/PrivateScrollReveal'

export async function generateMetadata(): Promise<Metadata> {
    const page = await getPrivateBankingPage()
    return buildPageMetadata(page.seo, page.slug)
}

export default async function Home() {
    const page = await getPrivateBankingPage()
    const form = await getFormContent(page.request.formId)

    return (
        <>
            <PrivateScrollReveal>
                <HeroPrivate heroItem={page.hero} />
            </PrivateScrollReveal>
            <PrivateScrollReveal
                as="section"
                className="section"
                id={page.services.id}
                animateOnLoad
            >
                <PrivateServices data={page.services} />
            </PrivateScrollReveal>
            <PrivateScrollReveal
                as="section"
                className="section"
                id={page.deposits.id}
            >
                <div className="container">
                    <PrivateDeposits content={page.deposits} />
                </div>
            </PrivateScrollReveal>
            <PrivateScrollReveal
                as="section"
                className="section"
                id={page.offers.id}
            >
                <div className="container">
                    <PrivateOffers content={page.offers} />
                </div>
            </PrivateScrollReveal>
            <PrivateScrollReveal
                as="section"
                className="section"
                id={page.cards.id}
            >
                <div className="container">
                    <PrivateCards content={page.cards} />
                </div>
            </PrivateScrollReveal>
            <PrivateScrollReveal
                as="section"
                className="section"
                id={page.partners.id}
            >
                <div className="container">
                    <PrivatePartners
                        partners={page.partners.items}
                        title={page.partners.title}
                        subtitle={page.partners.subtitle}
                    />
                </div>
            </PrivateScrollReveal>
            <PrivateScrollReveal as="section">
                <PrivateBanner content={page.banner} />
            </PrivateScrollReveal>
            <PrivateScrollReveal
                as="section"
                className="section"
                id={page.request.id}
            >
                <PrivateRequest
                    content={page.request}
                    form={form}
                />
            </PrivateScrollReveal>
            <PrivateScrollReveal
                as="section"
                className="section"
                id={page.faq.id}
            >
                <PrivateFaq content={page.faq} />
            </PrivateScrollReveal>
            <PrivateScrollReveal>
                <DocumentsSection
                    id={page.documents.id}
                    title={page.documents.title}
                    documents={page.documents.items}
                    archive={page.documents.archive}
                    appearance="private"
                />
            </PrivateScrollReveal>
        </>
    )
}
