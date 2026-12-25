export const GRID_COLS = 4
export const GRID_GAP = 24
export const PEEK = 108

export const EXPAND_TRANSITION = {
    duration: 0.6,
    ease: [0.22, 1, 0.36, 1] as const
}

/** Свёрнутый вид выбранной карточки гаснет в начале раскрытия и проявляется в конце закрытия. */
export const GHOST_FADE = { duration: 0.2 }

export type Rect = { top: number; left: number; width: number; height: number }

export type StackSide = 'left' | 'right'

/** Последний столбец прижимает раскрытую карточку к правому краю, остальные — к левому. */
export function stackSideForIndex(index: number): StackSide {
    return index >= 0 && index % GRID_COLS === GRID_COLS - 1 ? 'left' : 'right'
}

export type RestPlacement = {
    index: number
    row: number
    /** Сдвиг от исходной ячейки: правые столбцы вправо, левые и тот же столбец — влево. */
    direction: 'left' | 'right'
}

export function placeRest(count: number, activeIndex: number): RestPlacement[] {
    const activeCol = activeIndex % GRID_COLS

    return Array.from({ length: count }, (_, index) => index)
        .filter((index) => index !== activeIndex)
        .map((index) => ({
            index,
            row: Math.floor(index / GRID_COLS),
            direction: index % GRID_COLS > activeCol ? 'right' : 'left'
        }))
}

/** Конечная позиция соседа: ближайший к раскрытой карточке виден в окне peek, остальные уходят за край. */
export function restTarget(
    placement: RestPlacement,
    cell: Rect,
    stageWidth: number,
    side: StackSide,
    activeCol: number
): Rect {
    const col = placement.index % GRID_COLS
    const step = cell.width + GRID_GAP

    if (side === 'left') {
        // Лента слева: карточки последнего столбца стоят у раскрытой, остальные левее.
        const order = GRID_COLS - 1 - col
        return { ...cell, left: PEEK - cell.width - order * step }
    }

    if (placement.direction === 'right') {
        const order = col - activeCol - 1
        return { ...cell, left: stageWidth - PEEK + order * step }
    }

    // Уезжают влево целиком, сохраняя порядок столбцов.
    return { ...cell, left: cell.left - (activeCol + 1) * step }
}

export function relativeRect(element: Element, origin: DOMRect): Rect {
    const r = element.getBoundingClientRect()
    return { top: r.top - origin.top, left: r.left - origin.left, width: r.width, height: r.height }
}

/** clip-path окна размером с `inner` внутри `outer`. */
export function clipInset(inner: Rect, outer: Rect, radius: number) {
    const top = inner.top - outer.top
    const left = inner.left - outer.left
    const right = outer.left + outer.width - (inner.left + inner.width)
    const bottom = outer.top + outer.height - (inner.top + inner.height)
    return `inset(${top}px ${right}px ${bottom}px ${left}px round ${radius}px)`
}

export function fullInset(radius: number) {
    return `inset(0px 0px 0px 0px round ${radius}px)`
}
