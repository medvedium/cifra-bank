import type { DepositCalculatorContent } from './deposits'
import type { ExchangeRatesContent } from './rates'
import type { BreadcrumbItem, HeroItem, Products, Seo } from './shared'

export interface DepositFaqQuestion {
    id: string
    title: string
    content: string
}

export interface DepositFaqCategory {
    id: string
    title: string
    items: DepositFaqQuestion[]
}

export interface DepositsPage {
    slug: string
    seo: Seo
    breadcrumbs: BreadcrumbItem[]
    faq: {
        title: string
        ariaLabel: string
        allLabel: string
        categories: DepositFaqCategory[]
    }
}

export interface HomePage {
    slug: string
    seo: Seo
    hero: {
        items: HeroItem[]
    }
    products: Products
    calculator: DepositCalculatorContent
    rates?: ExchangeRatesContent
}

export interface CorporateHomePage {
    slug: string
    seo: Seo
    hero: {
        items: HeroItem[]
    }
    products: Products
}

export interface SearchPage {
    slug: string
    seo: Seo
    heading: string
    submitLabel: string
    empty: string
    loadMore: string
    countPrefix: string
    variants: {
        one: string
        few: string
        many: string
    }
    prevPageLabel: string
    nextPageLabel: string
}

export interface SearchHit {
    title: string
    category: string
    href: string
}

export interface NotFoundPage {
    slug: string
    seo: Seo
    code: string
    heading: string
    text: string
    cta: {
        label: string
        href: string
    }
}