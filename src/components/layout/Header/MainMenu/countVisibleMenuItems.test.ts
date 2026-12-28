import { describe, expect, it } from 'vitest'
import { countVisibleMenuItems } from './countVisibleMenuItems'

describe('countVisibleMenuItems', () => {
    it('оставляет все пункты, если они помещаются без «Ещё»', () => {
        expect(countVisibleMenuItems([80, 90, 70], 40, 240)).toBe(3)
    })

    it('прячет хвост, если вместе с «Ещё» пункты не помещаются', () => {
        expect(countVisibleMenuItems([80, 90, 70, 60], 40, 220)).toBe(2)
    })

    it('оставляет только «Ещё», если даже первый пункт с ним не помещается', () => {
        expect(countVisibleMenuItems([120, 80], 40, 140)).toBe(0)
    })
})
