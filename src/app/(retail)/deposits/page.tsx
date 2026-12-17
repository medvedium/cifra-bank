import { Metadata } from 'next'
import { getDepositsPage } from '@/lib/content/loader'
import { buildPageMetadata } from '@/lib/seo/metadata'
import AccordionTabs from '@/components/features/AccordionTabs'
import Breadcrumbs from '@/components/ui/Breadcrumbs'

export async function generateMetadata(): Promise<Metadata> {
    const page = await getDepositsPage()
    return buildPageMetadata(page.seo, page.slug)
}

export default async function DepositsPage() {
    const page = await getDepositsPage()
    const { faq } = page
    const faqTabs = [
        {
            id: 'all',
            title: faq.allLabel,
            items: faq.categories.flatMap((category) => category.items)
        },
        ...faq.categories
    ]

    return (
        <>
            <Breadcrumbs items={page.breadcrumbs} />

            <section className="section">
                <div className="container">
                    <h2 className="text-h2">{faq.title}</h2>
                    <AccordionTabs items={faqTabs} ariaLabel={faq.ariaLabel} defaultSelectedKey="all" />
                </div>
            </section>
        </>
    )
}