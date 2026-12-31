'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import Link from '@/components/ui/SiteLink'
import type { Swiper as SwiperType } from 'swiper'
import { Swiper, SwiperSlide } from 'swiper/react'
import 'swiper/css'
import type { PrivatePartner } from '@/lib/content/types'
import SwiperNav from '@/components/features/private/PrivateServices/SwiperNav/SwiperNav'
import { mapSwiperProgress, SWIPER_PROGRESS_MIN } from '@/components/features/private/PrivateServices/mapSwiperProgress'
import styles from './PrivatePartners.module.scss'

export default function PrivatePartners({
    partners,
    title,
    subtitle
}: {
    partners: PrivatePartner[]
    title: string
    subtitle: string
}) {
    const swiperRef = useRef<SwiperType | null>(null)
    const [progress, setProgress] = useState(SWIPER_PROGRESS_MIN)
    const [isPrevDisabled, setIsPrevDisabled] = useState(true)
    const [isNextDisabled, setIsNextDisabled] = useState(false)
    const uniquePartners = partners.filter(
        (partner, index) => partners.findIndex(({ slug }) => slug === partner.slug) === index
    )

    function syncNavigation(swiper: SwiperType) {
        setProgress(mapSwiperProgress(swiper.progress))
        setIsPrevDisabled(swiper.isBeginning)
        setIsNextDisabled(swiper.isEnd)
    }

    return (
        <div className={styles.partners}>
            <h2 className={styles.title}>{title}</h2>
            <p className={styles.subtitle}>{subtitle}</p>
            <Swiper
                className={styles.swiper}
                slidesPerView="auto"
                spaceBetween={16}
                breakpoints={{ 992: { slidesPerView: 5, spaceBetween: 24, allowTouchMove: false } }}
                onSwiper={(swiper) => {
                    swiperRef.current = swiper
                    syncNavigation(swiper)
                }}
                onProgress={syncNavigation}
                onSlideChange={syncNavigation}
                onResize={syncNavigation}
            >
                {uniquePartners.map((partner) => (
                    <SwiperSlide
                        key={partner.slug}
                        className={styles.slide}
                    >
                        <Link
                            className={styles.card}
                            href={`/partners/${partner.slug}`}
                        >
                            <span
                                className={styles.cover}
                                data-accessibility-image
                                style={{
                                    backgroundImage: `linear-gradient(rgba(0, 0, 0, .55), rgba(0, 0, 0, .55)), url("${partner.cover}")`
                                }}
                            />
                            <Image
                                className={styles.logo}
                                src={partner.logo}
                                width={56}
                                height={56}
                                alt=""
                            />
                            <span className={styles.cardTitle}>{partner.title}</span>
                        </Link>
                    </SwiperSlide>
                ))}
            </Swiper>
            <div className={styles.navigation}>
                <SwiperNav
                    progress={progress}
                    isPrevDisabled={isPrevDisabled}
                    isNextDisabled={isNextDisabled}
                    onPrev={() => swiperRef.current?.slidePrev()}
                    onNext={() => swiperRef.current?.slideNext()}
                />
            </div>
        </div>
    )
}
