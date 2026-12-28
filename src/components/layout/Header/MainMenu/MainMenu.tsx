'use client'

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import type { MainMenuItem, MenuItem } from '@/lib/content/types'
import TextLink from '@/components/ui/TextLink'
import { countVisibleMenuItems } from './countVisibleMenuItems'
import { groupOverflowMenuItems } from './groupOverflowMenuItems'
import styles from './MainMenu.module.scss'

const HOVER_QUERY = '(hover: hover) and (pointer: fine)'
const CLOSE_DELAY_MS = 200
const MORE_LABEL = 'Ещё'

interface MainMenuProps {
    items: MainMenuItem[]
}

function canHover() {
    return window.matchMedia(HOVER_QUERY).matches
}

function MenuLinks({ links }: { links: MenuItem[] }) {
    return (
        <ul className={styles.dropdownColumn}>
            {links.map((link) => (
                <li key={link.href}>
                    <TextLink
                        className={styles.dropdownLink}
                        href={link.href}
                    >
                        {link.label}
                    </TextLink>
                    {link.mark ? <span className={styles.menuMark}>{link.mark}</span> : null}
                </li>
            ))}
        </ul>
    )
}

function OverflowItem({ item }: { item: MainMenuItem }) {
    if (item.dropdown) {
        const stackedAside = item.dropdown.columns.length < 2

        return (
            <div className={styles.moreGroup}>
                <span className={styles.moreTitle}>{item.label}</span>
                <div className={styles.moreColumns}>
                    {item.dropdown.columns.map((column, columnIndex) => (
                        <div
                            className={styles.moreColumn}
                            key={columnIndex}
                        >
                            <MenuLinks links={column} />
                            {stackedAside && item.dropdown?.aside && columnIndex === 0 ? (
                                <>
                                    <span className={styles.moreAsideTitle}>{item.dropdown.aside.title}</span>
                                    <MenuLinks links={item.dropdown.aside.links} />
                                </>
                            ) : null}
                        </div>
                    ))}
                    {!stackedAside && item.dropdown.aside ? (
                        <div className={styles.moreColumn}>
                            <span className={styles.moreAsideTitle}>{item.dropdown.aside.title}</span>
                            <MenuLinks links={item.dropdown.aside.links} />
                        </div>
                    ) : null}
                </div>
            </div>
        )
    }

    if (item.href) {
        return (
            <TextLink
                className={styles.moreTitle}
                href={item.href}
            >
                {item.label}
            </TextLink>
        )
    }

    return <span className={styles.moreTitle}>{item.label}</span>
}

export default function MainMenu({ items }: MainMenuProps) {
    const baseId = useId()
    const pathname = usePathname()
    const rootRef = useRef<HTMLUListElement>(null)
    const measureRef = useRef<HTMLUListElement>(null)
    const closeTimeoutRef = useRef<number | null>(null)
    const [openIndex, setOpenIndex] = useState<number | null>(null)
    const [menuPathname, setMenuPathname] = useState(pathname)
    const [visibleCount, setVisibleCount] = useState(items.length)
    const moreIndex = items.length
    const visibleItems = items.slice(0, visibleCount)
    const overflowItems = items.slice(visibleCount)
    const overflowBlocks = groupOverflowMenuItems(overflowItems)

    function cancelClose() {
        if (closeTimeoutRef.current !== null) {
            window.clearTimeout(closeTimeoutRef.current)
            closeTimeoutRef.current = null
        }
    }

    function openAt(index: number) {
        cancelClose()
        setOpenIndex(index)
    }

    function scheduleClose() {
        cancelClose()
        closeTimeoutRef.current = window.setTimeout(() => {
            setOpenIndex(null)
            closeTimeoutRef.current = null
        }, CLOSE_DELAY_MS)
    }

    if (pathname !== menuPathname) {
        setMenuPathname(pathname)
        setOpenIndex(null)
    } else if (openIndex !== null && openIndex !== moreIndex && openIndex >= visibleCount) {
        setOpenIndex(null)
    }

    useLayoutEffect(() => {
        const list = rootRef.current
        const measure = measureRef.current
        const nav = list?.parentElement

        if (!list || !measure || !nav) {
            return
        }

        const update = () => {
            const measured = [...measure.children] as HTMLElement[]
            const moreWidth = measured.at(-1)?.offsetWidth ?? 0
            const itemWidths = measured.slice(0, -1).map((node) => node.offsetWidth)
            const nextCount = countVisibleMenuItems(itemWidths, moreWidth, nav.clientWidth)

            setVisibleCount((current) => (current === nextCount ? current : nextCount))
        }

        update()

        const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update)

        resizeObserver?.observe(nav)
        resizeObserver?.observe(measure)

        const mutationObserver = new MutationObserver(update)
        mutationObserver.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['data-accessibility', 'data-theme']
        })

        void document.fonts?.ready.then(update)

        return () => {
            resizeObserver?.disconnect()
            mutationObserver.disconnect()
        }
    }, [items])

    useEffect(() => {
        return () => cancelClose()
    }, [pathname])

    useEffect(() => {
        if (openIndex === null) {
            return
        }

        function onPointerDown(event: globalThis.PointerEvent) {
            if (!rootRef.current?.contains(event.target as Node)) {
                cancelClose()
                setOpenIndex(null)
            }
        }

        function onKeyDown(event: KeyboardEvent) {
            if (event.key !== 'Escape') {
                return
            }

            const trigger = rootRef.current?.querySelector<HTMLButtonElement>(`button[data-menu-index="${openIndex}"]`)
            cancelClose()
            setOpenIndex(null)
            trigger?.focus()
        }

        document.addEventListener('pointerdown', onPointerDown)
        document.addEventListener('keydown', onKeyDown)

        return () => {
            document.removeEventListener('pointerdown', onPointerDown)
            document.removeEventListener('keydown', onKeyDown)
        }
    }, [openIndex])

    function renderDropdownPanel(item: MainMenuItem, panelId: string, isOpen: boolean) {
        if (!item.dropdown) {
            return null
        }

        return (
            <div
                className={styles.dropdown}
                id={panelId}
                hidden={!isOpen}
            >
                <div className={`container ${styles.dropdownInner}`}>
                    <div className={styles.dropdownMain}>
                        <span className={styles.dropdownTitle}>{item.label}</span>
                        <div className={styles.dropdownColumns}>
                            {item.dropdown.columns.map((column, columnIndex) => (
                                <MenuLinks
                                    links={column}
                                    key={columnIndex}
                                />
                            ))}
                        </div>
                    </div>
                    {item.dropdown.aside ? (
                        <div className={styles.dropdownAside}>
                            <span className={styles.dropdownTitle}>{item.dropdown.aside.title}</span>
                            <MenuLinks links={item.dropdown.aside.links} />
                        </div>
                    ) : null}
                </div>
            </div>
        )
    }

    return (
        <>
            <ul
                className={styles.menuList}
                ref={rootRef}
            >
                {visibleItems.map((item, index) => {
                    const isOpen = openIndex === index
                    const triggerId = `${baseId}-trigger-${index}`
                    const panelId = `${baseId}-panel-${index}`

                    return (
                        <li
                            className={styles.menuItem}
                            key={item.label}
                            onMouseEnter={() => {
                                if (!canHover()) {
                                    return
                                }

                                if (item.dropdown) {
                                    openAt(index)
                                    return
                                }

                                cancelClose()
                                setOpenIndex(null)
                            }}
                            onMouseLeave={() => {
                                if (!canHover()) {
                                    return
                                }

                                scheduleClose()
                            }}
                            onBlur={(event) => {
                                if (!event.currentTarget.contains(event.relatedTarget as Node)) {
                                    cancelClose()
                                    setOpenIndex(null)
                                }
                            }}
                        >
                            {item.dropdown ? (
                                <>
                                    <button
                                        type="button"
                                        className={styles.menuTrigger}
                                        id={triggerId}
                                        data-menu-index={index}
                                        aria-expanded={isOpen}
                                        aria-controls={panelId}
                                        onClick={() => {
                                            if (canHover()) {
                                                openAt(index)
                                                return
                                            }

                                            setOpenIndex(isOpen ? null : index)
                                        }}
                                    >
                                        {item.label}
                                    </button>
                                    {renderDropdownPanel(item, panelId, isOpen)}
                                </>
                            ) : item.href ? (
                                <TextLink
                                    className={styles.menuLink}
                                    href={item.href}
                                >
                                    {item.label}
                                </TextLink>
                            ) : (
                                <span className={styles.menuLink}>{item.label}</span>
                            )}
                        </li>
                    )
                })}
                {overflowItems.length > 0 ? (
                    <li
                        className={styles.menuItem}
                        onMouseEnter={() => {
                            if (!canHover()) {
                                return
                            }

                            openAt(moreIndex)
                        }}
                        onMouseLeave={() => {
                            if (!canHover()) {
                                return
                            }

                            scheduleClose()
                        }}
                        onBlur={(event) => {
                            if (!event.currentTarget.contains(event.relatedTarget as Node)) {
                                cancelClose()
                                setOpenIndex(null)
                            }
                        }}
                    >
                        <button
                            type="button"
                            className={styles.menuTrigger}
                            id={`${baseId}-trigger-more`}
                            data-menu-index={moreIndex}
                            aria-expanded={openIndex === moreIndex}
                            aria-controls={`${baseId}-panel-more`}
                            onClick={() => {
                                if (canHover()) {
                                    openAt(moreIndex)
                                    return
                                }

                                setOpenIndex(openIndex === moreIndex ? null : moreIndex)
                            }}
                        >
                            {MORE_LABEL}
                        </button>
                        <div
                            className={styles.dropdown}
                            id={`${baseId}-panel-more`}
                            hidden={openIndex !== moreIndex}
                        >
                            <div className={`container ${styles.dropdownInner}`}>
                                <div className={styles.moreMenu}>
                                    {overflowBlocks.map((block) =>
                                        block.kind === 'stack' ? (
                                            <div
                                                className={styles.moreStack}
                                                key={block.items.map((item) => item.label).join('-')}
                                            >
                                                {block.items.map((item) => (
                                                    <OverflowItem
                                                        item={item}
                                                        key={item.label}
                                                    />
                                                ))}
                                            </div>
                                        ) : (
                                            <div
                                                className={styles.moreMerged}
                                                key={block.item.label}
                                            >
                                                {block.leading.map((item) => (
                                                    <OverflowItem
                                                        item={item}
                                                        key={item.label}
                                                    />
                                                ))}
                                                <OverflowItem item={block.item} />
                                                {block.trailing.map((item) => (
                                                    <OverflowItem
                                                        item={item}
                                                        key={item.label}
                                                    />
                                                ))}
                                            </div>
                                        )
                                    )}
                                </div>
                            </div>
                        </div>
                    </li>
                ) : null}
            </ul>
            <div
                className={styles.measureClip}
                aria-hidden="true"
            >
                <ul
                    className={styles.measureList}
                    ref={measureRef}
                >
                    {items.map((item) => (
                        <li
                            className={styles.menuItem}
                            key={item.label}
                        >
                            <span className={item.dropdown ? styles.menuTrigger : styles.menuLink}>{item.label}</span>
                        </li>
                    ))}
                    <li className={styles.menuItem}>
                        <span className={styles.menuTrigger}>{MORE_LABEL}</span>
                    </li>
                </ul>
            </div>
        </>
    )
}
