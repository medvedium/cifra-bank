'use client'

import { useRef, useState } from 'react'
import type { Swiper as SwiperType } from 'swiper'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Grid } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/grid'
import styles from './PrivateServicesMobile.module.scss'
import type { PrivateService } from '@/lib/content/types'
import { PrivateLeftArrowIcon, PrivateRightArrowIcon } from '@/components/ui/Icons'
import ServiceCard from '@/components/features/PrivateServices/ServiceCard/ServiceCard'
import ServiceCardPanel from '@/components/features/PrivateServices/ServiceCardPanel/ServiceCardPanel'

const PROGRESS_MIN = 0.2

function mapProgress(raw: number) {
    return PROGRESS_MIN + raw * (1 - PROGRESS_MIN)
}

export default function PrivateServicesMobile({ data }: { data: PrivateService }) {
    const swiperRef = useRef<SwiperType | null>(null)
    const [swiperProgress, setSwiperProgress] = useState(PROGRESS_MIN)
    const [isPrevDisabled, setIsPrevDisabled] = useState(true)
    const [isNextDisabled, setIsNextDisabled] = useState(false)
    const [activeSlug, setActiveSlug] = useState<string | null>(null)

    const active = data.items.find((i) => i.slug === activeSlug) ?? null

    function syncNavigation(swiper: SwiperType) {
        setIsPrevDisabled(swiper.isBeginning)
        setIsNextDisabled(swiper.isEnd)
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
    )
}
