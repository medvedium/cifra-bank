import { describe, expect, it } from 'vitest'
import { placeRest, restTarget, stackSideForIndex } from './flip'

const cell = { top: 0, left: 0, width: 282, height: 310 }

describe('placeRest', () => {
    it('pins every column except the last to the left edge', () => {
        expect([0, 1, 2, 3, 4, 7].map(stackSideForIndex)).toEqual(['right', 'right', 'right', 'left', 'right', 'left'])
    })

    it('sends columns to the right further right and the same or left columns to the left', () => {
        expect(placeRest(8, 1).map(({ index, direction }) => [index, direction])).toEqual([
            [0, 'left'],
            [2, 'right'],
            [3, 'right'],
            [4, 'left'],
            [5, 'left'],
            [6, 'right'],
            [7, 'right']
        ])
    })

    it('parks the nearest right neighbour in the peek and the left ones off the left edge', () => {
        const placements = placeRest(8, 1)
        const right = placements.find((item) => item.index === 2)!
        const left = placements.find((item) => item.index === 0)!

        expect(restTarget(right, { ...cell, left: 612 }, 1200, 'right', 1).left).toBe(1200 - 108)
        expect(restTarget(left, cell, 1200, 'right', 1).left).toBe(-(282 + 24) * 2)
    })
})
