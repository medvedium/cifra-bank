export function countVisibleMenuItems(itemWidths: number[], moreWidth: number, available: number) {
    const total = itemWidths.reduce((sum, width) => sum + width, 0)

    if (total <= available) {
        return itemWidths.length
    }

    let used = 0
    let count = 0

    for (const width of itemWidths) {
        if (used + width + moreWidth <= available) {
            used += width
            count += 1
            continue
        }

        break
    }

    return count
}
