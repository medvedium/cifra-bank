'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { Swiper as SwiperType } from 'swiper'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Grid } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/grid'
import styles from './PrivateServices.module.scss'
import type { PrivateService } from '@/lib/content/types'
import { PrivateLeftArrowIcon, PrivateRightArrowIcon } from '@/components/ui/Icons'
import ServiceCard from '@/components/features/PrivateServices/ServiceCard/ServiceCard'
import ServiceCover from '@/components/features/PrivateServices/ServiceCover/ServiceCover'
import ServiceCardPanel from '@/components/features/PrivateServices/ServiceCardPanel/ServiceCardPanel'

const MOBILE_QUERY = '(max-width: 990.98px)'
const PROGRESS_MIN = 0.2

function subscribeMobile(onChange: () => void) {
    const mql = window.matchMedia(MOBILE_QUERY)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
}

function useIsMobile() {
    return useSyncExternalStore(
        subscribeMobile,
        () => window.matchMedia(MOBILE_QUERY).matches,
        () => false
    )
}

interface PrivateServicesProps {
    data: PrivateService
}

export default function PrivateServices({ data }: PrivateServicesProps) {
    const isMobile = useIsMobile()
    const swiperRef = useRef<SwiperType | null>(null)

    function mapProgress(raw: number) {
        return PROGRESS_MIN + raw * (1 - PROGRESS_MIN)
    }

    const [swiperProgress, setSwiperProgress] = useState<number>(PROGRESS_MIN)
    const [isPrevDisabled, setIsPrevDisabled] = useState(true)
    const [isNextDisabled, setIsNextDisabled] = useState(false)

    const [activeSlug, setActiveSlug] = useState<string | null>(null)
    const active = data.items.find((i) => i.slug === activeSlug) ?? null
    const activeIndex = data.items.findIndex((i) => i.slug === activeSlug)
    const stackSide = activeIndex >= 0 && activeIndex % 4 === 3 ? 'left' : 'right'
    const restItems = active ? data.items.filter((i) => i.slug !== activeSlug) : []

    function syncNavigation(swiper: SwiperType) {
        if (swiper) {
            setIsPrevDisabled(swiper.isBeginning)
            setIsNextDisabled(swiper.isEnd)
        }
    }

    function handleSelect(slug: string) {
        setActiveSlug((prev) => (prev === slug ? null : slug))
    }

    useEffect(() => {
        if (activeSlug === null) return

        function onKeyDown(e: KeyboardEvent) {
            if (e.key === 'Escape') {
                setActiveSlug(null)
            }
        }
        document.addEventListener('keydown', onKeyDown)
        return () => {
            document.removeEventListener('keydown', onKeyDown)
        }
    }, [activeSlug])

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
        <div className="container">
            <h2 className={`text-h2 ${styles.title}`}>{data.title}</h2>
            <p className={`text-t1 ${styles.subtitle}`}>{data.subtitle}</p>

            <div className={styles.services}>
                {isMobile ? (
                    <>
                        <Swiper
                            modules={[Grid]}
                            slidesPerView={1.5}
                            spaceBetween={12}
                            grid={{ rows: 2, fill: 'row' }}
                            className={styles.swiper}
                            onSwiper={(swiper) => {
                                swiperRef.current = swiper
                                setSwiperProgress(mapProgress(swiper.progress))
                                syncNavigation(swiper)
                            }}
                            onProgress={(swiper) => {
                                setSwiperProgress(mapProgress(swiper.progress))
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
                            {data.items.map((item) => (
                                <SwiperSlide key={item.slug}>
                                    <ServiceCard
                                        item={item}
                                        variant="mobile"
                                        isActive={item.slug === activeSlug}
                                        onSelect={handleSelect}
                                    />
                                </SwiperSlide>
                            ))}
                        </Swiper>
                        <div className={styles.swiperControls}>
                            <button
                                className={styles.swiperPrev}
                                type="button"
                                aria-label="Назад"
                                onClick={() => swiperRef.current?.slidePrev()}
                                disabled={isPrevDisabled}
                            >
                                <PrivateLeftArrowIcon />
                            </button>
                            <div className={styles.swiperProgressBar}>
                                <div
                                    className={styles.swiperProgressBarFill}
                                    style={{ width: `${swiperProgress * 100}%` }}
                                />
                            </div>
                            <button
                                className={styles.swiperNext}
                                type="button"
                                aria-label="Вперёд"
                                onClick={() => swiperRef.current?.slideNext()}
                                disabled={isNextDisabled}
                            >
                                <PrivateRightArrowIcon />
                            </button>
                        </div>
                        {active && (
                            <ServiceCardPanel
                                item={active}
                                onClose={() => setActiveSlug(null)}
                            />
                        )}
                    </>
                ) : (
                    <div
                        className={styles.stage}
                        data-expanded={active ? 'true' : undefined}
                        data-stack={active ? stackSide : undefined}
                    >
                        {active ? (
                            <div className={styles.track}>
                                {stackSide === 'left' && restList}
                                <div className={styles.expanded}>
                                    <ServiceCover item={active} />
                                    <div className={styles.panel}>
                                        <ServiceCardPanel
                                            item={active}
                                            onClose={() => setActiveSlug(null)}
                                        />
                                    </div>
                                </div>
                                {stackSide === 'right' && restList}
                            </div>
                        ) : (
                            <ul className={styles.grid}>
                                {data.items.map((item) => (
                                    <li key={item.slug}>
                                        <ServiceCard
                                            item={item}
                                            onSelect={handleSelect}
                                            isActive={false}
                                        />
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}
