'use client'

import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import type { Swiper as SwiperType } from 'swiper'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Grid } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/grid'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import styles from './PrivateServicesMobile.module.scss'
import modalStyles from './ServiceModal/ServiceModal.module.scss'
import type { PrivateService } from '@/lib/content/types'
import ServiceCard from '@/components/features/private/PrivateServices/ServiceCard/ServiceCard'
import ServiceModal from '@/components/features/private/PrivateServices/PrivateServicesMobile/ServiceModal/ServiceModal'
import SwiperNav from '@/components/features/private/PrivateServices/SwiperNav/SwiperNav'
import { mapSwiperProgress, SWIPER_PROGRESS_MIN } from '@/components/features/private/PrivateServices/mapSwiperProgress'
import { useIsClient } from '@/lib/hooks'
import PrivateScrollReveal from '@/components/features/private/PrivateScrollReveal'

export default function PrivateServicesMobile({ data }: { data: PrivateService }) {
    const swiperRef = useRef<SwiperType | null>(null)
    const [swiperProgress, setSwiperProgress] = useState(SWIPER_PROGRESS_MIN)
    const [isPrevDisabled, setIsPrevDisabled] = useState(true)
    const [isNextDisabled, setIsNextDisabled] = useState(false)
    const [activeSlug, setActiveSlug] = useState<string | null>(null)
    const isClient = useIsClient()

    const active = data.items.find((i) => i.slug === activeSlug) ?? null

    useEffect(() => {
        if (!activeSlug) return

        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'

        function onKeyDown(e: KeyboardEvent) {
            if (e.key === 'Escape') setActiveSlug(null)
        }

        document.addEventListener('keydown', onKeyDown)
        return () => {
            document.body.style.overflow = previousOverflow
            document.removeEventListener('keydown', onKeyDown)
        }
    }, [activeSlug])

    function syncNavigation(swiper: SwiperType) {
        setIsPrevDisabled(swiper.isBeginning)
        setIsNextDisabled(swiper.isEnd)
    }

    function closeSheet() {
        setActiveSlug(null)
    }

    function openService(slug: string) {
        setActiveSlug(slug)
    }

    function handleSelect(slug: string) {
        setActiveSlug((prev) => (prev === slug ? null : slug))
    }

    return (
        <>
            <Swiper
                modules={[Grid]}
                slidesPerView={1.5}
                spaceBetween={12}
                grid={{ rows: 2, fill: 'row' }}
                className={styles.swiper}
                style={{ '--services-columns': Math.ceil(data.items.length / 2) } as CSSProperties}
                onSwiper={(swiper) => {
                    swiperRef.current = swiper
                    setSwiperProgress(mapSwiperProgress(swiper.progress))
                    syncNavigation(swiper)
                }}
                onProgress={(swiper) => {
                    setSwiperProgress(mapSwiperProgress(swiper.progress))
                    syncNavigation(swiper)
                }}
                onSlideChange={(swiper) => {
                    syncNavigation(swiper)
                }}
                breakpoints={{
                    460: {
                        slidesPerView: 2,
                        grid: {
                            rows: 2,
                            fill: 'row'
                        }
                    },
                    768: {
                        slidesPerView: 3,
                        grid: {
                            rows: 2,
                            fill: 'row'
                        }
                    }
                }}
            >
                {data.items.map((item, index) => (
                    <SwiperSlide key={item.slug}>
                        <PrivateScrollReveal
                            className={styles.cardReveal}
                            delay={index * 50}
                            animateOnLoad
                        >
                            <ServiceCard
                                item={item}
                                variant="mobile"
                                isActive={item.slug === activeSlug}
                                onSelect={handleSelect}
                            />
                        </PrivateScrollReveal>
                    </SwiperSlide>
                ))}
            </Swiper>
            <SwiperNav
                progress={swiperProgress}
                isPrevDisabled={isPrevDisabled}
                isNextDisabled={isNextDisabled}
                onPrev={() => swiperRef.current?.slidePrev()}
                onNext={() => swiperRef.current?.slideNext()}
            />
            {isClient &&
                createPortal(
                    <AnimatePresence>
                        {active ? (
                            <motion.div
                                key="service-modal"
                                className={modalStyles.serviceModal}
                                role="dialog"
                                aria-modal="true"
                                aria-label={active.title}
                                initial={{ y: '100%' }}
                                animate={{ y: 0 }}
                                exit={{ y: '100%' }}
                                transition={{ duration: 0.3, ease: [0.22, 1, 0.35, 1] }}
                            >
                                <ServiceModal
                                    items={data.items}
                                    activeSlug={active.slug}
                                    onClose={closeSheet}
                                    onSelect={openService}
                                />
                            </motion.div>
                        ) : null}
                    </AnimatePresence>,
                    document.body
                )}
        </>
    )
}
