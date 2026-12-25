'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import type { Swiper as SwiperType } from 'swiper'
import { Swiper, SwiperSlide } from 'swiper/react'
import 'swiper/css'
import styles from './ServiceModal.module.scss'
import type { PrivateServiceItem } from '@/lib/content/types'
import { PrivateCloseIcon } from '@/components/ui/private'
import ServiceCardPanel from '@/components/features/private/PrivateServices/ServiceCardPanel/ServiceCardPanel'
import ServiceCard from '@/components/features/private/PrivateServices/ServiceCard/ServiceCard'
import SwiperNav from '@/components/features/private/PrivateServices/SwiperNav/SwiperNav'
import { mapSwiperProgress, SWIPER_PROGRESS_MIN } from '@/components/features/private/PrivateServices/mapSwiperProgress'

interface ServiceModalProps {
    items: PrivateServiceItem[]
    activeSlug: string
    onClose: () => void
    onSelect: (slug: string) => void
}

export default function ServiceModal({ items, activeSlug, onClose, onSelect }: ServiceModalProps) {
    const swiperRef = useRef<SwiperType | null>(null)
    const layoutRef = useRef<HTMLDivElement>(null)
    const skipScroll = useRef(true)
    const [swiperProgress, setSwiperProgress] = useState(SWIPER_PROGRESS_MIN)
    const [isPrevDisabled, setIsPrevDisabled] = useState(true)
    const [isNextDisabled, setIsNextDisabled] = useState(false)

    const active = items.find((item) => item.slug === activeSlug)

    useEffect(() => {
        if (skipScroll.current) {
            skipScroll.current = false
            return
        }

        layoutRef.current?.parentElement?.scrollTo({ top: 0, behavior: 'smooth' })
    }, [activeSlug])

    function syncNavigation(swiper: SwiperType) {
        setIsPrevDisabled(swiper.isBeginning)
        setIsNextDisabled(swiper.isEnd)
    }

    if (!active) return null

    return (
        <div
            ref={layoutRef}
            className={styles.layout}
        >
            <div className={styles.cover}>
                <Image
                    src={active.cover.mobile.src}
                    alt=""
                    data-accessibility-image
                    width={active.cover.mobile.width}
                    height={active.cover.mobile.height}
                    className={styles.coverImage}
                />
                <div
                    className={styles.shade}
                    aria-hidden
                    data-accessibility-image
                />
            </div>
            <button
                type="button"
                className={styles.close}
                onClick={onClose}
                aria-label="Закрыть"
            >
                <PrivateCloseIcon />
            </button>
            <div className={styles.header}>
                <h2 className={styles.title}>{active.title}</h2>
                <p className={styles.description}>{active.descriptionMobile}</p>
                {active.logo && (
                    <Image
                        src={active.logo.src}
                        alt=""
                        width={active.logo.width}
                        height={active.logo.height}
                        className={styles.logoImage}
                    />
                )}
            </div>
            <div className={styles.content}>
                <ServiceCardPanel
                    item={active}
                    onClose={onClose}
                />
            </div>
            <div className={styles.slider}>
                <Swiper
                    slidesPerView="auto"
                    spaceBetween={12}
                    slidesOffsetBefore={16}
                    slidesOffsetAfter={16}
                    observer
                    observeParents
                    className={styles.swiper}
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
                >
                    {items.map((item) => (
                        <SwiperSlide
                            key={item.slug}
                            className={styles.slide}
                        >
                            <ServiceCard
                                item={item}
                                variant="mobile"
                                isActive={item.slug === activeSlug}
                                onSelect={onSelect}
                            />
                        </SwiperSlide>
                    ))}
                </Swiper>
                <SwiperNav
                    progress={swiperProgress}
                    isPrevDisabled={isPrevDisabled}
                    isNextDisabled={isNextDisabled}
                    onPrev={() => swiperRef.current?.slidePrev()}
                    onNext={() => swiperRef.current?.slideNext()}
                    inset
                />
            </div>
        </div>
    )
}
