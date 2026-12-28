import type { MainMenuItem } from '@/lib/content/types'

export type OverflowBlock =
    | { kind: 'stack'; items: MainMenuItem[] }
    | { kind: 'wide'; item: MainMenuItem; leading: MainMenuItem[]; trailing: MainMenuItem[] }

export function isLeafMenuItem(item: MainMenuItem) {
    return !item.dropdown
}

export function isWideOverflowItem(item: MainMenuItem) {
    return (item.dropdown?.columns.length ?? 0) > 1
}

function isSoloLeafStack(block: OverflowBlock | undefined): block is { kind: 'stack'; items: MainMenuItem[] } {
    return block?.kind === 'stack' && block.items.length === 1 && isLeafMenuItem(block.items[0])
}

export function groupOverflowMenuItems(items: MainMenuItem[]): OverflowBlock[] {
    const blocks: OverflowBlock[] = []
    let stack: MainMenuItem[] = []

    const flushStack = () => {
        if (stack.length === 0) {
            return
        }

        blocks.push({ kind: 'stack', items: stack })
        stack = []
    }

    for (const item of items) {
        if (isWideOverflowItem(item)) {
            flushStack()
            blocks.push({ kind: 'wide', item, leading: [], trailing: [] })
            continue
        }

        stack.push(item)
    }

    flushStack()

    const merged: OverflowBlock[] = []

    for (let index = 0; index < blocks.length; index += 1) {
        const block = blocks[index]
        const next = blocks[index + 1]

        if (isSoloLeafStack(block) && next?.kind === 'wide') {
            const afterWide = blocks[index + 2]
            const trailing = isSoloLeafStack(afterWide) ? afterWide.items : []

            merged.push({
                kind: 'wide',
                item: next.item,
                leading: block.items,
                trailing
            })
            index += trailing.length > 0 ? 2 : 1
            continue
        }

        if (block.kind === 'wide') {
            const trailing = isSoloLeafStack(next) ? next.items : []

            merged.push({
                kind: 'wide',
                item: block.item,
                leading: [],
                trailing
            })

            if (trailing.length > 0) {
                index += 1
            }

            continue
        }

        merged.push(block)
    }

    return merged
}
