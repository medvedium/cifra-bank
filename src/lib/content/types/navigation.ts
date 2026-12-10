export interface Navigation {
    audience: AudienceItem[]
    topLinks: MenuItem[]
    topSideLinks: HeaderButton[]
    mainMenu: MainMenuItem[]
}

export interface HeaderButton {
    color: 'primary' | 'secondary' | 'white' | undefined
    label: string
    href: string
    mobileHref?: string
}

export interface AudienceItem {
    id: string
    label: string
    href: string
}

export interface FooterPhone {
    label: string
    href: string
    caption?: string
}

export interface FooterStoreLink {
    id: 'appstore' | 'appgallery' | 'rustore' | 'googleplay'
    label: string
    href: string
}

export interface FooterSocialLink {
    id: 'vk' | 'telegram'
    label: string
    href: string
}

export interface FooterNavGroup {
    title: string
    columns: MenuItem[][]
}

export interface FooterContent {
    phones: FooterPhone[]
    app: {
        title: string
        mobileTitle: string
        qrImage: string
        qrAlt: string
        stores: FooterStoreLink[]
    }
    contacts: MenuItem[]
    additional: MenuItem[]
    social: FooterSocialLink[]
    feedback: MenuItem
    onlineCall: {
        label: string
    }
    bio: {
        label: string
        href: string
        alt: string
    }
    accessibility: {
        label: string
        offLabel: string
        onLabel: string
    }
    nav: {
        primary: FooterNavGroup[]
        secondary: FooterNavGroup[]
    }
    city: {
        current: string
        searchPlaceholder: string
        items: string[]
    }
    copyright: string
}

export interface MenuItem {
    label: string
    href: string
    mark?: string
}

export interface MainMenuItem {
    label: string
    href?: string
    dropdown?: MainMenuDropdown
}

export interface MainMenuDropdown {
    columns: MenuItem[][]
    aside?: MainMenuAside
}

export interface MainMenuAside {
    title: string
    links: MenuItem[]
}