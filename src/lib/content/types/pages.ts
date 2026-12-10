import type { DepositCalculatorContent } from './deposits'
import type { ExchangeRatesContent } from './rates'
import type { HeroItem, Products, Seo } from './shared'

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