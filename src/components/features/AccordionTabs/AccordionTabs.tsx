'use client'

import { useCallback, useEffect, useRef, useState, type FocusEvent, type ReactNode } from 'react'
import { Tab, TabList, TabPanel, TabPanels, Tabs } from '@/components/ui/Tabs'
import { Accordion } from '@/components/ui/Accordion'
import { ChevronLeftIcon, ChevronRightIcon } from '@/components/ui/Icons'
import styles from './AccordionTabs.module.scss'

export interface AccordionTabsAccordionItem {
    id: string
    title: string
    content: ReactNode
}

export interface AccordionTabsItem {
    id: string
    title: string
    defaultOpenId?: string
    items: AccordionTabsAccordionItem[]
}

export interface AccordionTabsProps {
    items: AccordionTabsItem[]
    ariaLabel: string
    defaultSelectedKey?: string
    variant?: 'segment' | 'underline'
    appearance?: 'retail' | 'private'
}

export default function AccordionTabs({
    items,
    ariaLabel,
    defaultSelectedKey,
    variant = 'segment',
    appearance = 'retail'
}: AccordionTabsProps) {
    const selectedKey = defaultSelectedKey ?? items[0]?.id
    const tabListViewportRef = useRef<HTMLDivElement>(null)
    const [canScrollLeft, setCanScrollLeft] = useState(false)
    const [canScrollRight, setCanScrollRight] = useState(false)

    const updateScrollControls = useCallback(() => {
        const tabList = tabListViewportRef.current?.querySelector<HTMLElement>('[role="tablist"]')
        if (!tabList) return

        setCanScrollLeft(tabList.scrollLeft > 1)
        setCanScrollRight(tabList.scrollWidth > tabList.clientWidth + tabList.scrollLeft + 1)
    }, [])

    useEffect(() => {
        const viewport = tabListViewportRef.current
        const tabList = viewport?.querySelector<HTMLElement>('[role="tablist"]')
        if (!viewport || !tabList) return

        updateScrollControls()
        tabList.addEventListener('scroll', updateScrollControls, { passive: true })
        window.addEventListener('resize', updateScrollControls)

        const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(updateScrollControls)
        resizeObserver?.observe(viewport)
        resizeObserver?.observe(tabList)

        return () => {
            tabList.removeEventListener('scroll', updateScrollControls)
            window.removeEventListener('resize', updateScrollControls)
            resizeObserver?.disconnect()
        }
    }, [items, updateScrollControls])

    const scrollTabList = (direction: -1 | 1) => {
        const tabList = tabListViewportRef.current?.querySelector<HTMLElement>('[role="tablist"]')
        if (!tabList) return

        tabList.scrollBy({
            left: direction * Math.max(tabList.clientWidth * 0.75, 120),
            behavior: 'smooth'
        })
    }

    const handleTabFocus = (event: FocusEvent<HTMLDivElement>) => {
        const focusedTab = event.target
        if (!(focusedTab instanceof HTMLElement) || !focusedTab.matches('[role="tab"]')) return

        const tabList = event.currentTarget.querySelector<HTMLElement>('[role="tablist"]')
        const controls = event.currentTarget.parentElement
        if (!tabList || !controls) return

        const tabRect = focusedTab.getBoundingClientRect()
        const listRect = tabList.getBoundingClientRect()
        const leftControl = controls.querySelector<HTMLElement>(`.${styles.scrollButtonLeft}`)
        const rightControl = controls.querySelector<HTMLElement>(`.${styles.scrollButtonRight}`)
        const focusGap = 8
        const visibleLeft = listRect.left + (leftControl?.getBoundingClientRect().width ?? 0) + focusGap
        const visibleRight = listRect.right - (rightControl?.getBoundingClientRect().width ?? 0) - focusGap

        if (tabRect.left < visibleLeft) {
            tabList.scrollBy({ left: tabRect.left - visibleLeft, behavior: 'smooth' })
        } else if (tabRect.right > visibleRight) {
            tabList.scrollBy({ left: tabRect.right - visibleRight, behavior: 'smooth' })
        }
    }

    return (
        <div className={styles.wrapper} data-appearance={appearance}>
            <Tabs defaultSelectedKey={selectedKey} variant={variant}>
                <div className={styles.tabListControls}>
                    <div
                        className={styles.tabListViewport}
                        ref={tabListViewportRef}
                        onFocusCapture={handleTabFocus}
                    >
                        <TabList aria-label={ariaLabel}>
                            {items.map((tab) => (
                                <Tab id={tab.id} key={tab.id}>
                                    {tab.title}
                                </Tab>
                            ))}
                        </TabList>
                    </div>
                    {canScrollLeft && (
                        <button
                            className={`${styles.scrollButton} ${styles.scrollButtonLeft}`}
                            type="button"
                            aria-label="Прокрутить вкладки влево"
                            onClick={() => scrollTabList(-1)}
                        >
                            <ChevronLeftIcon className={styles.scrollIcon} />
                        </button>
                    )}
                    {canScrollRight && (
                        <button
                            className={`${styles.scrollButton} ${styles.scrollButtonRight}`}
                            type="button"
                            aria-label="Прокрутить вкладки вправо"
                            onClick={() => scrollTabList(1)}
                        >
                            <ChevronRightIcon className={styles.scrollIcon} />
                        </button>
                    )}
                </div>

                <TabPanels className={styles.tabPanels}>
                    {items.map((tab) => (
                        <TabPanel id={tab.id} key={tab.id} shouldForceMount>
                            <Accordion
                                items={tab.items}
                                defaultOpenId={tab.defaultOpenId}
                                appearance={appearance}
                            />
                        </TabPanel>
                    ))}
                </TabPanels>
            </Tabs>
        </div>
    )
}