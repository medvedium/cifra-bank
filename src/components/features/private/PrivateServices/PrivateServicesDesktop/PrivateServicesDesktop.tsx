'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { animate, useReducedMotionConfig } from 'motion/react'
import PrivateScrollReveal from '@/components/features/private/PrivateScrollReveal'
import styles from './PrivateServicesDesktop.module.scss'
import type { PrivateService, PrivateServiceItem } from '@/lib/content/types'
import ServiceCard from '@/components/features/private/PrivateServices/ServiceCard/ServiceCard'
import ServiceCover from '@/components/features/private/PrivateServices/ServiceCover/ServiceCover'
import ServiceCardPanel from '@/components/features/private/PrivateServices/ServiceCardPanel/ServiceCardPanel'
import {
    clipInset,
    EXPAND_TRANSITION,
    fullInset,
    GHOST_FADE,
    placeRest,
    relativeRect,
    restTarget,
    stackSideForIndex
} from './flip'

type Phase = 'idle' | 'opening' | 'open' | 'closing'

function ExpandedBody({
    item,
    onClose
}: {
    item: PrivateServiceItem
    onClose: () => void
}) {
    return (
        <div className={styles.expandedInner}>
            <ServiceCover item={item} />
            <div className={styles.panel}>
                <ServiceCardPanel
                    item={item}
                    onClose={onClose}
                />
            </div>
        </div>
    )
}

function noop() {}

/**
 * Раскрытие: соседи разъезжаются в стороны, выбранная карточка растёт
 * из своей ячейки и прижимается к краю. Закрытие — обратно.
 */
export default function PrivateServicesDesktop({ data }: { data: PrivateService }) {
    const stageRef = useRef<HTMLDivElement>(null)
    const expandedRef = useRef<HTMLDivElement>(null)
    const ghostRef = useRef<HTMLDivElement>(null)
    const reduceMotion = useReducedMotionConfig()

    const [activeSlug, setActiveSlug] = useState<string | null>(null)
    const [phase, setPhase] = useState<Phase>('idle')

    const active = data.items.find((i) => i.slug === activeSlug) ?? null
    const activeIndex = data.items.findIndex((i) => i.slug === activeSlug)
    const stackSide = stackSideForIndex(activeIndex)
    const placements = active ? placeRest(data.items.length, activeIndex) : []
    const isAnimating = phase === 'opening' || phase === 'closing'

    function openService(slug: string) {
        if (phase !== 'idle') return
        setActiveSlug(slug)
        setPhase(reduceMotion ? 'open' : 'opening')
    }

    function closeService() {
        if (phase !== 'open') return
        if (reduceMotion) {
            setActiveSlug(null)
            setPhase('idle')
            return
        }
        setPhase('closing')
    }

    function handleSelect(slug: string) {
        if (isAnimating) return
        if (activeSlug === slug) {
            closeService()
            return
        }
        if (activeSlug) {
            setActiveSlug(slug)
            return
        }
        openService(slug)
    }

    useLayoutEffect(() => {
        if (!activeSlug) return
        const stage = stageRef.current
        const expanded = expandedRef.current
        if (!stage || !expanded) return

        const origin = stage.getBoundingClientRect()
        const radius = parseFloat(getComputedStyle(stage).getPropertyValue('--border-radius')) || 0
        const cellOf = (slug: string) => stage.querySelector(`[data-service-slug="${slug}"]`)
        const activeCell = cellOf(activeSlug)
        if (!activeCell) return

        const cardRect = relativeRect(activeCell, origin)
        const stageWidth = origin.width
        const activeCol = activeIndex % 4
        const restPlacements = placeRest(data.items.length, activeIndex)

        // Конечные места соседей считаем от ячеек сетки, а не от старой ленты.
        stage.querySelectorAll<HTMLElement>('[data-rest-index]').forEach((restEl) => {
            const index = Number(restEl.dataset.restIndex)
            const cellEl = stage.querySelector(`[data-service-slug="${data.items[index]?.slug}"]`)
            const placement = restPlacements.find((item) => item.index === index)
            if (!cellEl || !placement) return
            const cell = relativeRect(cellEl, origin)
            const target = restTarget(placement, cell, stageWidth, stackSide, activeCol)
            restEl.style.top = `${target.top}px`
            restEl.style.left = `${target.left}px`
            restEl.style.width = `${target.width}px`
            restEl.style.height = `${target.height}px`
        })

        if (!isAnimating) return
        const ghost = ghostRef.current
        if (!ghost) return

        const opening = phase === 'opening'
        const expandedRect = relativeRect(expanded, origin)
        const collapsedClip = clipInset(cardRect, expandedRect, radius)

        Object.assign(ghost.style, {
            top: `${cardRect.top - expandedRect.top}px`,
            left: `${cardRect.left - expandedRect.left}px`,
            width: `${cardRect.width}px`,
            height: `${cardRect.height}px`,
            opacity: opening ? '1' : '0'
        })
        expanded.style.clipPath = opening ? collapsedClip : fullInset(radius)

        const contentShift = { x: cardRect.left - expandedRect.left, y: cardRect.top - expandedRect.top }
        const content = expanded.firstElementChild as HTMLElement | null
        if (content) {
            content.style.transform = opening ? `translate(${contentShift.x}px, ${contentShift.y}px)` : 'none'
        }

        const animations = [
            animate(
                expanded,
                { clipPath: opening ? [collapsedClip, fullInset(radius)] : [fullInset(radius), collapsedClip] },
                EXPAND_TRANSITION
            ),
            animate(
                ghost,
                { opacity: opening ? [1, 0] : [0, 1] },
                opening ? GHOST_FADE : { ...GHOST_FADE, delay: EXPAND_TRANSITION.duration - GHOST_FADE.duration }
            )
        ]

        if (content) {
            animations.push(
                animate(
                    content,
                    opening
                        ? { x: [contentShift.x, 0], y: [contentShift.y, 0] }
                        : { x: [0, contentShift.x], y: [0, contentShift.y] },
                    EXPAND_TRANSITION
                )
            )
        }

        stage.querySelectorAll<HTMLElement>('[data-rest-index]').forEach((restEl) => {
            const index = Number(restEl.dataset.restIndex)
            const cellEl = stage.querySelector(`[data-service-slug="${data.items[index]?.slug}"]`)
            if (!cellEl) return
            const cell = relativeRect(cellEl, origin)
            const dx = cell.left - restEl.offsetLeft
            const dy = cell.top - restEl.offsetTop
            if (opening) restEl.style.transform = `translate(${dx}px, ${dy}px)`
            animations.push(
                animate(restEl, opening ? { x: [dx, 0], y: [dy, 0] } : { x: [0, dx], y: [0, dy] }, EXPAND_TRANSITION)
            )
        })

        let cancelled = false
        Promise.all(animations.map((a) => a.finished)).then(() => {
            if (cancelled) return
            if (content) content.style.transform = ''
            if (opening) {
                setPhase('open')
                return
            }
            setActiveSlug(null)
            setPhase('idle')
        })

        return () => {
            cancelled = true
            animations.forEach((a) => a.stop())
        }
    }, [phase, activeSlug, isAnimating, activeIndex, data.items, stackSide])

    useEffect(() => {
        if (phase !== 'open') return

        function onKeyDown(e: KeyboardEvent) {
            if (e.key === 'Escape') closeService()
        }
        document.addEventListener('keydown', onKeyDown)
        return () => document.removeEventListener('keydown', onKeyDown)
    })

    return (
        <div
            ref={stageRef}
            className={styles.stage}
            data-expanded={active ? 'true' : undefined}
            data-animating={isAnimating ? 'true' : undefined}
            data-stack={active ? stackSide : undefined}
        >
            {/* Сетка остаётся смонтированной: по ней меряются ячейки, а reveal не перезапускается после закрытия. */}
            <ul
                className={styles.grid}
                aria-hidden={active ? true : undefined}
                inert={active ? true : undefined}
            >
                {data.items.map((item, index) => (
                    <PrivateScrollReveal
                        as="li"
                        key={item.slug}
                        data-service-slug={item.slug}
                        className={styles.cardCell}
                        delay={index * 50}
                        animateOnLoad
                    >
                        <ServiceCard
                            item={item}
                            onSelect={handleSelect}
                        />
                    </PrivateScrollReveal>
                ))}
            </ul>

            {active ? (
                <div className={styles.track}>
                    {placements.map((placement) => {
                        const item = data.items[placement.index]
                        return (
                            <div
                                key={item.slug}
                                className={styles.restItem}
                                data-rest-index={placement.index}
                            >
                                <ServiceCard
                                    item={item}
                                    onSelect={handleSelect}
                                />
                            </div>
                        )
                    })}
                    <div
                        ref={expandedRef}
                        className={styles.expanded}
                        data-expanded-slot
                    >
                        <ExpandedBody
                            item={active}
                            onClose={closeService}
                        />
                        {isAnimating ? (
                            <div
                                ref={ghostRef}
                                className={styles.ghost}
                                aria-hidden
                                inert
                            >
                                <ServiceCard
                                    item={active}
                                    onSelect={noop}
                                />
                            </div>
                        ) : null}
                    </div>
                </div>
            ) : null}
        </div>
    )
}
