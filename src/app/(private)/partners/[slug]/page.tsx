import PrivatePartnerDetails from '@/components/features/private/PrivatePartnerDetails'
import PrivateRequest from '@/components/features/private/PrivateRequest'
import { getFormContent, getPrivateBankingPage } from '@/lib/content/loader'
import { buildPageMetadata } from '@/lib/seo/metadata'
import type { PrivatePartner } from '@/lib/content/types'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

type PartnerPageProps = {
    params: Promise<{ slug: string }>
}

export const dynamicParams = false

async function findPartners(slug: string): Promise<PrivatePartner[]> {
    const page = await getPrivateBankingPage()
    return page.partners.items.filter((partner) => partner.slug === slug)
}

export async function generateStaticParams() {
    const page = await getPrivateBankingPage()
    return Array.from(new Set(page.partners.items.map((partner) => partner.slug)), (slug) => ({ slug }))
}

export async function generateMetadata({ params }: PartnerPageProps): Promise<Metadata> {
    const { slug } = await params
    const partners = await findPartners(slug)
    const partner = partners[0]

    if (!partner) {
        notFound()
    }

    return buildPageMetadata(
        {
            title: `${partner.title} | «Цифра банк»`,
            description: `${partner.title}. ${partner.details.description[0]}`.slice(0, 160)
        },
        `/partners/${partner.slug}`
    )
}

export default async function PartnerPage({ params }: PartnerPageProps) {
    const { slug } = await params
    const page = await getPrivateBankingPage()
    const partners = page.partners.items.filter((item) => item.slug === slug)

    if (partners.length === 0) {
        notFound()
    }

    const form = await getFormContent(page.request.formId)

    return (
        <>
            <PrivatePartnerDetails
                partners={partners}
                description={page.partners.detailDescription}
                websiteLabel={page.partners.websiteLabel}
                detailsLabel={page.partners.detailsLabel}
            />
            <section id={page.request.id}>
                <PrivateRequest content={page.request} form={form} />
            </section>
        </>
    )
}
