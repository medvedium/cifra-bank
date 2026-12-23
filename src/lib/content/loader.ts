import {
    CorporateHomePage,
    CookieNoticeContent,
    DepositsConfig,
    DepositsPage,
    FooterContent,
    HomePage,
    Navigation,
    NotFoundPage,
    PrivateDepositsConfig,
    PrivatePage,
    RatesConfig,
    SearchPage,
    ServicePackagesPage,
    SiteInfo
} from '@/lib/content/types'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { FormContent, FormId } from '@/lib/forms/types'

const contentDir = path.join(process.cwd(), 'content')

// Функция-хэлпер для загрузки данных из JSON
async function readJson<T>(relativePath: string): Promise<T> {
    const filePath = path.join(contentDir, relativePath)
    const raw = await readFile(filePath, 'utf8')
    return JSON.parse(raw) as T
}

// Получение общих данных сайта
export async function getSiteInfo(): Promise<SiteInfo> {
    return readJson<SiteInfo>('site.json')
}

export async function getNavigation(audience: string): Promise<Navigation> {
    return readJson(`navigation/${audience}.json`)
}

export async function getFooter(): Promise<FooterContent> {
    return readJson<FooterContent>('footer.json')
}

export async function getCookieNoticeContent(): Promise<CookieNoticeContent> {
    return readJson<CookieNoticeContent>('common/cookies.json')
}

// Получение данных для страниц сайта

// 1. Retail
export async function getHomePage(): Promise<HomePage> {
    return readJson<HomePage>('pages/home.json')
}

export async function getDepositsPage(): Promise<DepositsPage> {
    return readJson<DepositsPage>('pages/retail/deposits.json')
}

export async function getServicePackagesPage(): Promise<ServicePackagesPage> {
    return readJson<ServicePackagesPage>('pages/service-packages.json')
}

export async function getSearchPage(): Promise<SearchPage> {
    return readJson<SearchPage>('pages/search.json')
}

export async function getNotFoundPage(): Promise<NotFoundPage> {
    return readJson<NotFoundPage>('pages/not-found.json')
}

// 2. Corporate
export async function getCorporateHomePage(): Promise<CorporateHomePage> {
    return readJson<CorporateHomePage>('pages/corporate/mainpage.json')
}

// 3. Private Banking
export async function getPrivateBankingPage(): Promise<PrivatePage> {
    return readJson<PrivatePage>('pages/private/mainpage.json')
}

// Получение настроек сайта
export async function getDepo(): Promise<DepositsConfig> {
    return readJson<DepositsConfig>('common/depo.json')
}

export async function getPrivateDepo(): Promise<PrivateDepositsConfig> {
    return readJson<PrivateDepositsConfig>('common/private-depo.json')
}

export async function getRates(): Promise<RatesConfig> {
    return readJson<RatesConfig>('common/rates.json')
}

// Получение данных для форм
export async function getFormContent(formId: FormId): Promise<FormContent> {
    return readJson(`forms/${formId}.json`)
}