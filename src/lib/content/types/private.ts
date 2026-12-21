import type { FormId } from '@/lib/forms/types'
import type { HeroCtaAction, ImageSource, Seo, DocumentType } from './shared'

export type PrivateButtonVariant =
    | 'primary'
    | 'secondary'
    | 'secondaryDark'
    | 'outlineOnDark'
    | 'glass'
    | 'text'
    | 'textSecondary'

export interface PrivateHeroCta {
    label: string
    href?: string
    action?: HeroCtaAction
    variant?: PrivateButtonVariant
}

export interface PrivateAnchor {
    id: string
    label: string
}

export interface PrivatePartner {
    slug: string
    title: string
    partnerName: string
    logo: string
    cover: string
    details: {
        description: string[]
        listTitle: string
        items: string[]
        websiteUrl: string
    }
}

export type PrivateServiceBody =
    | { kind: 'bullets'; columns: 1 | 2; items: string[] }
    | { kind: 'features'; items: { icon: string; title: string; text?: string }[] }

export interface PrivateServiceItem {
    slug: string
    title: string
    description: string
    descriptionMobile: string
    icon: string
    logo: {
        src: string
        width: number
        height: number
    } | null
    cover: {
        desktop: ImageSource
        mobile: ImageSource
    }
    details: {
        title: string
        body: PrivateServiceBody
        informer: string | null
        contacts: {
            phone: string
            email: string
        } | null
        media: {
            src: string
            poster: string
            title?: string | null
        } | null
    }
}

export interface PrivateService {
    id: string
    title: string
    subtitle: string
    items: PrivateServiceItem[]
}

/** Витрина карточки вклада (не из private-depo — только презентация). */
export interface PrivateDepositCardContent {
    title: string
    cover: ImageSource | null
    highlight: {
        prefix?: string | null
        value: string
        caption: string
        footnote?: boolean
    }
    stats: { value: string; label: string }[]
}

/** Контент модалки «Подробные условия». */
export interface PrivateDepositDetailsContent {
    title: string
    rows: { label: string; value: string }[]
    tooltip?: string | null
    ctaLabel: string
}

/** Продукт витрины; currency+id связывают с common/private-depo.json. */
export interface PrivateDepositProductContent {
    currency: string
    id: string
    card: PrivateDepositCardContent
    details: PrivateDepositDetailsContent
}

/** Тексты UI калькулятора на странице. */
export interface PrivateDepositsViewSection {
    title: string
    disclaimer: string
    footerText: string
    buttonLabel: string
    buttonHref: string
    detailsLabel: string
    calculateLabel: string
}

/** Оболочка секции вкладов (тарифы calc — в common/private-depo.json). */
export interface PrivateDepositsSection {
    id: string
    title: string
    subtitle: string
    subtitleMobile?: string
    calc: PrivateDepositsViewSection
    products: PrivateDepositProductContent[]
}

export interface PrivateOfferCta {
    label: string
    href: string
    target?: '_self' | '_blank'
}

export interface PrivateOfferFeature {
    icon: string
    title: string
}

export interface PrivateOfferRate {
    prefix: string
    value: string
    caption: string
    note: string
}

/** Фото и декоративные волны карточки спецпредложения. */
export interface PrivateOfferMedia {
    desktop: ImageSource
    /** Слои mobile снизу вверх. На desktop не показываются. */
    mobile: ImageSource[]
    waveDesktop: ImageSource
    waveMobile: ImageSource
}

export interface PrivateOfferCardContent {
    id: string
    variant: 'savings' | 'metals'
    title: string
    media: PrivateOfferMedia
    rate?: PrivateOfferRate
    features?: PrivateOfferFeature[]
    partner?: string
    cta: PrivateOfferCta
    details?: {
        title: string
        rows: { label: string; value: string; note?: string }[]
        cta: PrivateOfferCta
    }
}

export interface PrivateOffersSection {
    id: string
    title: string
    subtitle: string
    items: PrivateOfferCardContent[]
}

export interface PrivateCardsFeature {
    icon: string
    title: string
}

export interface PrivateCardsSection {
    id: string
    title: string
    image: ImageSource
    features: PrivateCardsFeature[]
    cta: PrivateOfferCta
}

export interface PrivateBannerContent {
    title: string
    subtitle: string
    description: string
    image: {
        mobile: string
        desktop: string
    }
}

export interface PrivateRequestSection {
    id: string
    formId: FormId
    title: string
    description: string
    decor: {
        left: string
        right: string
    }
}

export interface PrivateFaqItem {
    id: string
    title: string
    answer?: string
}

export interface PrivateFaqTab {
    id: string
    title: string
    defaultOpenId?: string
    items: PrivateFaqItem[]
}

export interface PrivateFaqSection {
    id: string
    title: string
    ariaLabel: string
    items: PrivateFaqTab[]
}

export interface PrivateDocumentsSection {
    id: string
    title: string
    items: DocumentType[]
    archive: DocumentType[]
}

export interface PrivatePage {
    slug: string
    seo: Seo
    hero: PrivateHero
    anchors: PrivateAnchor[]
    services: PrivateService
    deposits: PrivateDepositsSection
    offers: PrivateOffersSection
    cards: PrivateCardsSection
    banner: PrivateBannerContent
    request: PrivateRequestSection
    faq: PrivateFaqSection
    partners: {
        id: string
        title: string
        subtitle: string
        detailDescription: string
        websiteLabel: string
        detailsLabel: string
        items: PrivatePartner[]
    }
    documents: PrivateDocumentsSection
}

export interface PrivateHero {
    title: string
    description: string
    cta: PrivateHeroCta[]
    image: {
        alt: string
        desktop: {
            src: string
            width: number
            height: number
        }
    }
}