import type { BreadcrumbItem, Button, HeroItem, Seo, TabItem } from './shared'

export interface ServicePackagesPage {
    slug: string
    seo: Seo
    breadcrumbs: BreadcrumbItem[]
    hero: {
        items: HeroItem[]
    }
    tabs: TabItem[]
    tabContent: Record<string, { blocks: TabBlock[] }>
    cards: {
        items: ServicePackagesCard[]
    }
}

export interface ServicePackagesCard {
    type: string
    title: string
    description: string
    features: ServicePackagesCardFeatures[]
    cta: Button[]
}

export interface ServicePackagesCardFeatures {
    value: string
    description: string
}

export interface AdvantagesBlock {
    type: 'advantages'
    title: string
    featured: Array<{
        title: string
        description: string
        imageUrl: string
        imageAlt: string
    }>
    items: Array<{
        title: string
        description: string
    }>
}
export interface ComboBannerBlock {
    type: 'comboBanner'
    title: string
    description: string
    href: string
    linkLabel: string
    imageUrl: string
    imageAlt: string
}
export type TabBlock = AdvantagesBlock | ComboBannerBlock