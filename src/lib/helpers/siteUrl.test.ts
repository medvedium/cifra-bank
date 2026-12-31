import { describe, expect, it } from 'vitest'
import { isBitrixPath, isNextPagePath, withoutTrailingSlash, withTrailingSlash } from './siteUrl'

describe('siteUrl', () => {
    it.each([
        ['/contacts', '/contacts/'],
        ['/contacts/', '/contacts/'],
        ['/', '/'],
        [
            '/information-disclosure/disclosure-reg#discl_anchor01',
            '/information-disclosure/disclosure-reg/#discl_anchor01'
        ],
        ['/news?page=2', '/news/?page=2'],
        ['/upload/terms.pdf', '/upload/terms.pdf'],
        ['https://job.cifra-bank.ru', 'https://job.cifra-bank.ru'],
        ['#request', '#request'],
        ['tel:+74952491162', 'tel:+74952491162']
    ])('withTrailingSlash(%s) → %s', (href, expected) => {
        expect(withTrailingSlash(href)).toBe(expected)
    })

    it('убирает завершающий слэш', () => {
        expect(withoutTrailingSlash('/private-banking/')).toBe('/private-banking')
        expect(withoutTrailingSlash('/')).toBe('/')
    })

    it('разделяет страницы Next и Bitrix', () => {
        expect(isNextPagePath('/private-banking/')).toBe(true)
        expect(isNextPagePath('/private-banking#faq')).toBe(true)
        expect(isNextPagePath('/partners/avto')).toBe(true)
        expect(isBitrixPath('/partners/')).toBe(true)
        expect(isBitrixPath('/')).toBe(true)
        expect(isBitrixPath('/personal-data-policy')).toBe(true)
        expect(isBitrixPath('//example.com/page')).toBe(false)
        expect(isBitrixPath('https://cifra-broker.ru')).toBe(false)
    })
})
