'use client'

import { useRef, useState, useSyncExternalStore } from 'react'
import type { Swiper as SwiperType } from 'swiper'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Grid } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/grid'
import styles from './PrivateServices.module.scss'
import type { PrivateService, PrivateServiceItem } from '@/lib/content/types'
import { ServiceIcon } from '@/components/features/PrivateServices/Icons'
import Image from 'next/image'
import { MaximizeIcon, PrivateLeftArrowIcon, PrivateRightArrowIcon } from '@/components/ui/Icons'

const MOBILE_QUERY = '(max-width: 990.98px)'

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

function ServiceCard({ item, variant }: { item: PrivateServiceItem; variant?: 'mobile' }) {
    return (
        <button
            className={`${styles.servicesCard} ${variant === 'mobile' ? styles.isMobile : ''}`}
            type="button"
        >
            <Image
                src={item.cover.mobile.src}
                alt=""
                width={item.cover.mobile.width}
                height={item.cover.mobile.height}
                className={styles.coverImage}
            />
            <div
                className={styles.shade}
                aria-hidden
            />
            <ServiceIcon
                name={item.icon}
                className={styles.cardIcon}
            />
            <div className={styles.cardContent}>
                <p className={styles.cardTitle}>
                    {item.title}
                    <MaximizeIcon className={styles.maximizeIcon} />
                </p>
                <p className={styles.cardSubtitle}>{item.description}</p>
            </div>
        </button>
    )
}

export default function PrivateServices({ data }: PrivateServicesProps) {
    const isMobile = useIsMobile()
    const swiperRef = useRef<SwiperType | null>(null)

    const PROGRESS_MIN = 0.2
    function mapProgress(raw: number) {
        return PROGRESS_MIN + raw * (1 - PROGRESS_MIN)
    }

    const [swiperProgress, setSwiperProgress] = useState<number>(PROGRESS_MIN)
    const [isPrevDisabled, setIsPrevDisabled] = useState(true)
    const [isNextDisabled, setIsNextDisabled] = useState(false)

    function syncNavigation(swiper: SwiperType) {
        if (swiper) {
            setIsPrevDisabled(swiper.isBeginning)
            setIsNextDisabled(swiper.isEnd)
        }
    }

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
                    </>
                ) : (
                    <ul className={styles.grid}>
                        {data.items.map((item) => (
                            <li key={item.slug}>
                                <ServiceCard item={item} />
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    )
}
