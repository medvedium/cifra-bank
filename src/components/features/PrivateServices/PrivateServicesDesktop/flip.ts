export const PEEK = 108
export const TRACK_GAP = 24
export const GRID_GAP = 24
export const GRID_COLS = 4

export const FLIP_TRANSITION = {
    type: 'spring' as const,
    stiffness: 280,
    damping: 34,
    mass: 0.9
}

export type Rect = { top: number; left: number; width: number; height: number }

export type FlipTransform = {
    x: number
    y: number
    scaleX: number
    scaleY: number
}

export type FlipState = {
    slug: string
    dir: 'in' | 'out'
    card: Rect
    expanded: Rect
}

export const FLIP_OPENED: FlipTransform = { x: 0, y: 0, scaleX: 1, scaleY: 1 }

/** Scale-FLIP: layout всегда expanded, визуальный размер — через scale от card */
export function getCollapsedTransform(card: Rect, expanded: Rect): FlipTransform {
    return {
        x: card.left - expanded.left,
        y: card.top - expanded.top,
        scaleX: expanded.width > 0 ? card.width / expanded.width : 1,
        scaleY: expanded.height > 0 ? card.height / expanded.height : 1
    }
}

export function toRect(r: DOMRect): Rect {
    return { top: r.top, left: r.left, width: r.width, height: r.height }
}

export function stackSideForIndex(index: number): 'left' | 'right' {
    return index >= 0 && index % GRID_COLS === 3 ? 'left' : 'right'
}

export function getExpandedRect(stage: DOMRect, stackSide: 'left' | 'right'): Rect {
    const width = stage.width - PEEK - TRACK_GAP
    const left = stackSide === 'right' ? stage.left : stage.left + PEEK + TRACK_GAP
    return { top: stage.top, left, width, height: stage.height }
}

export function getCardRect(stage: DOMRect, index: number): Rect {
    const col = index % GRID_COLS
    const row = Math.floor(index / GRID_COLS)
    const cellW = (stage.width - GRID_GAP * (GRID_COLS - 1)) / GRID_COLS
    const rows = 2
    const cellH = (stage.height - GRID_GAP * (rows - 1)) / rows
    return {
        top: stage.top + row * (cellH + GRID_GAP),
        left: stage.left + col * (cellW + GRID_GAP),
        width: cellW,
        height: cellH
    }
}
