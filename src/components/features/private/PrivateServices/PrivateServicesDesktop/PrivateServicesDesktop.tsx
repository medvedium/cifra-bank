'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'motion/react'
import PrivateScrollReveal from '@/components/features/private/PrivateScrollReveal'
import styles from './PrivateServicesDesktop.module.scss'
import type { PrivateService, PrivateServiceItem } from '@/lib/content/types'
import ServiceCard from '@/components/features/private/PrivateServices/ServiceCard/ServiceCard'
import ServiceCover from '@/components/features/private/PrivateServices/ServiceCover/ServiceCover'
import ServiceCardPanel from '@/components/features/private/PrivateServices/ServiceCardPanel/ServiceCardPanel'
import {
    FLIP_OPENED,
    FLIP_TRANSITION,
    type FlipState,
    getCardRect,
    getCollapsedTransform,
    getExpandedRect,
    stackSideForIndex,
    toRect
} from './flip'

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

export default function PrivateServicesDesktop({ data }: { data: PrivateService }) {
    const stageRef = useRef<HTMLDivElement>(null)
    const flipDoneRef = useRef(false)
    const closingRef = useRef(false)

    const [activeSlug, setActiveSlug] = useState<string | null>(null)
    const [flip, setFlip] = useState<FlipState | null>(null)
    /** Open handoff: оверлей ещё кадр поверх уже видимого track */
    const [handoff, setHandoff] = useState<FlipState | null>(null)

    const active = data.items.find((i) => i.slug === activeSlug) ?? null
    const activeIndex = data.items.findIndex((i) => i.slug === activeSlug)
    const stackSide = stackSideForIndex(activeIndex)
    const restItems = active ? data.items.filter((i) => i.slug !== activeSlug) : []
    const overlay = flip ?? handoff
    const overlayItem = overlay ? data.items.find((i) => i.slug === overlay.slug) : null

    // Open: сразу track+peek; close: сетка под оверлеем
    const showTrack = Boolean(activeSlug && flip?.dir !== 'out')
    const showGrid = !activeSlug || flip?.dir === 'out'
    const hideExpandedSlot = Boolean(flip?.dir === 'in' || handoff)

    function openService(slug: string) {
        if (flip || activeSlug) return
        const stage = stageRef.current
        if (!stage) return

        const cardEl = stage.querySelector<HTMLElement>(`[data-service-slug="${slug}"]`)
        const stageRect = stage.getBoundingClientRect()
        const index = data.items.findIndex((i) => i.slug === slug)
        const card = cardEl ? toRect(cardEl.getBoundingClientRect()) : getCardRect(stageRect, index)
        const expanded = getExpandedRect(stageRect, stackSideForIndex(index))

        flipDoneRef.current = false
        closingRef.current = false
        setActiveSlug(slug)
        setFlip({ slug, dir: 'in', card, expanded })
    }

    function closeService() {
        if (flip || !activeSlug) return
        const stage = stageRef.current
        if (!stage) return

        const index = data.items.findIndex((i) => i.slug === activeSlug)
        const stageRect = stage.getBoundingClientRect()
        const expandedEl = stage.querySelector<HTMLElement>(`[data-expanded-slot]`)
        const expanded = expandedEl
            ? toRect(expandedEl.getBoundingClientRect())
            : getExpandedRect(stageRect, stackSide)
        const card = getCardRect(stageRect, index)

        flipDoneRef.current = false
        closingRef.current = true
        setFlip({ slug: activeSlug, dir: 'out', card, expanded })
    }

    function handleSelect(slug: string) {
        if (flip) return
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

    function handleFlipComplete() {
        if (flipDoneRef.current) return
        flipDoneRef.current = true

        if (closingRef.current) {
            closingRef.current = false
            setFlip(null)
            setActiveSlug(null)
            return
        }

        const finished = flip
        if (!finished) return
        // Ещё кадр поверх track, чтобы не мигнуло
        setHandoff({
            ...finished,
            dir: 'in',
            card: finished.expanded,
            expanded: finished.expanded
        })
        setFlip(null)
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                setHandoff(null)
            })
        })
    }

    useEffect(() => {
        if (activeSlug === null && !flip) return

        function onKeyDown(e: KeyboardEvent) {
            if (e.key === 'Escape') closeService()
        }
        document.addEventListener('keydown', onKeyDown)
        return () => document.removeEventListener('keydown', onKeyDown)
    }, [activeSlug, flip])

    const restList = (
        <div className={styles.peek}>
            <ul className={styles.rest}>
                {restItems.map((item) => (
                    <li
                        key={item.slug}
                        className={styles.restItem}
                    >
                        <ServiceCard
                            item={item}
                            onSelect={handleSelect}
                        />
                    </li>
                ))}
            </ul>
        </div>
    )

    return (
        <div
            ref={stageRef}
            className={styles.stage}
            data-expanded={active || overlay ? 'true' : undefined}
            data-stack={
                active
                    ? stackSide
                    : overlay
                      ? stackSideForIndex(data.items.findIndex((i) => i.slug === overlay.slug))
                      : undefined
            }
        >
            <AnimatePresence
                mode="popLayout"
                initial={false}
            >
                {showTrack && active ? (
                    <div
                        className={styles.track}
                        key="expanded"
                    >
                        {stackSide === 'left' && restList}
                        <div
                            className={styles.expanded}
                            data-expanded-slot
                            style={
                                hideExpandedSlot ? { visibility: 'hidden' } : undefined
                            }
                        >
                            <ExpandedBody
                                item={active}
                                onClose={closeService}
                            />
                        </div>
                        {stackSide === 'right' && restList}
                    </div>
                ) : null}

                {showGrid ? (
                    <motion.ul
                        className={styles.grid}
                        key="grid"
                        initial={false}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, transition: { duration: 0.15 } }}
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
                    </motion.ul>
                ) : null}
            </AnimatePresence>

            {overlay && overlayItem && typeof document !== 'undefined'
                ? createPortal(
                      <motion.div
                          className={styles.flipOverlay}
                          style={{
                              top: overlay.expanded.top,
                              left: overlay.expanded.left,
                              width: overlay.expanded.width,
                              height: overlay.expanded.height
                          }}
                          initial={
                              flip
                                  ? overlay.dir === 'in'
                                      ? getCollapsedTransform(overlay.card, overlay.expanded)
                                      : FLIP_OPENED
                                  : false
                          }
                          animate={
                              overlay.dir === 'in'
                                  ? FLIP_OPENED
                                  : getCollapsedTransform(overlay.card, overlay.expanded)
                          }
                          transition={flip ? FLIP_TRANSITION : { duration: 0 }}
                          onAnimationComplete={flip ? handleFlipComplete : undefined}
                      >
                          {/* Close: initial opacity 1 — оверлей монтируется с нуля */}
                          <motion.div
                              className={styles.flipLayer}
                              initial={overlay.dir === 'out' ? { opacity: 1 } : false}
                              animate={{ opacity: overlay.dir === 'in' ? 1 : 0 }}
                              transition={
                                  overlay.dir === 'out'
                                      ? { duration: 0.2, delay: 0.14, ease: 'easeIn' }
                                      : { duration: 0 }
                              }
                          >
                              <ExpandedBody
                                  item={overlayItem}
                                  onClose={closeService}
                              />
                          </motion.div>
                      </motion.div>,
                      document.body
                  )
                : null}
        </div>
    )
}
