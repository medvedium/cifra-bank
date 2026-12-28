import { describe, expect, it } from 'vitest'
import { groupOverflowMenuItems } from './groupOverflowMenuItems'
import type { MainMenuItem } from '@/lib/content/types'

const deposits: MainMenuItem = { label: 'Депозиты', href: '/corporate/deposits' }
const payments: MainMenuItem = {
    label: 'Платежные сервисы',
    dropdown: {
        columns: [[{ label: 'Интернет-эквайринг', href: '/corporate/acquiring' }]]
    }
}
const overdraft: MainMenuItem = { label: 'Овердрафт', href: '/corporate/overdraft' }
const rates: MainMenuItem = { label: 'Курсы валют', href: '/#rates' }
const services: MainMenuItem = {
    label: 'Сервисы и услуги',
    dropdown: {
        columns: [[{ label: 'Кешбэк акциями', href: '/cashback' }]],
        aside: {
            title: 'Полезное',
            links: [{ label: 'Сбережения', href: '/deposits' }]
        }
    }
}
const about: MainMenuItem = {
    label: 'О банке',
    dropdown: {
        columns: [
            [{ label: 'Общая информация', href: '/information/' }],
            [{ label: 'Контакты', href: '/corporate/contacts/' }]
        ]
    }
}

describe('groupOverflowMenuItems', () => {
    it('складывает узкие пункты в одну колонку, а широкий пункт выносит рядом', () => {
        expect(groupOverflowMenuItems([deposits, payments, overdraft, about])).toEqual([
            { kind: 'stack', items: [deposits, payments, overdraft] },
            { kind: 'wide', item: about, leading: [], trailing: [] }
        ])
    })

    it('ставит одиночный пункт без подменю в колонку соседнего широкого пункта', () => {
        expect(groupOverflowMenuItems([rates, about])).toEqual([
            { kind: 'wide', item: about, leading: [rates], trailing: [] }
        ])
    })

    it('оставляет пункт без подменю в колонке с пунктом, у которого одно подменю', () => {
        expect(groupOverflowMenuItems([services, rates, about])).toEqual([
            { kind: 'stack', items: [services, rates] },
            { kind: 'wide', item: about, leading: [], trailing: [] }
        ])
    })
})
