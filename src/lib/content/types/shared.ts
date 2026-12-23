export interface SiteSearch {
    action: string
    placeholder: string
    mobilePlaceholder: string
    toggleLabel: string
    submitLabel: string
    clearLabel: string
}

export interface SiteInfo {
    name: string
    baseUrl: string
    phones: Phones
    email: string
    search: SiteSearch
}

export interface CookieNoticeContent {
    title: string
    content: {
        beforeLink: string
        link: {
            label: string
            href: string
        }
        afterLink: string
    }
    button: {
        label: string
    }
}

export interface Phones {
    russia: string
    russiaHref: string
    moscow: string
    moscowHref: string
}

export interface Seo {
    title: string
    description: string
}

export interface Products {
    title: string
    items: HomeProduct[]
}

export type HeroCtaAction = 'none' | 'link' | 'blank' | 'modal' | 'scroll'

export interface HeroCta {
    label: string
    className?: string
    color?: 'primary' | 'secondary' | 'white' | 'dark' | 'error'
    variant?: 'contained' | 'text' | 'outline'
    action?: HeroCtaAction
    href?: string
}

export interface HeroInformCard {
    title: string
    text: string
}

export interface ImageSource {
    src: string
    width: number
    height: number
    alt?: string
}

export interface HeroImage {
    alt: string
    desktop: ImageSource
    mobile?: ImageSource
}

export interface HeroItem {
    mark?: string
    /** HTML-разметка (допускаются span.accented и т.п.). */
    title: string
    /** HTML-разметка описания. */
    description?: string
    features?: string[]
    /** До двух CTA-кнопок. */
    ctas?: HeroCta[]
    /** Один hex или пара [from, to] для градиента. */
    background?: string | [string, string]
    markColor?: string
    textColor?: string
    titleColor?: string
    image: HeroImage
    inform?: HeroInformCard[]
}

export interface HomeProduct {
    title: string
    href: string
    description?: string
    linkLabel: string
    imageAlt: string
    imageWidth: number
    imageHeight: number
    imageUrl: string
}

export interface Button {
    href: string
    label: string
    classList: string
}

export interface TabItem {
    id: string
    label: string
}

export type BreadcrumbItem = {
    label: string
    href?: string
}

export type DocumentType = {
    id?: string
    title: string
    href: string
    extension: string
    size: string
    text: string
    description?: string
}