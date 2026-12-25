'use client'

import styles from './PrivateServices.module.scss'
import type { PrivateService } from '@/lib/content/types'
import { useIsClient, useIsMobile } from '@/lib/hooks'
import PrivateServicesMobile from './PrivateServicesMobile/PrivateServicesMobile'
import PrivateServicesDesktop from './PrivateServicesDesktop/PrivateServicesDesktop'

export default function PrivateServices({ data }: { data: PrivateService }) {
    const isClient = useIsClient()
    const isMobile = useIsMobile()
    // До гидрации ширина неизвестна: рендерим обе версии, нужную показывает CSS.
    const showMobile = !isClient || isMobile
    const showDesktop = !isClient || !isMobile

    return (
        <div className="container">
            <h2 className={`text-h2 ${styles.title}`}>{data.title}</h2>
            <p className={`text-t1 ${styles.subtitle}`}>{data.subtitle}</p>

            <div className={styles.services}>
                {showMobile ? (
                    <div className={styles.mobile}>
                        <PrivateServicesMobile data={data} />
                    </div>
                ) : null}
                {showDesktop ? (
                    <div className={styles.desktop}>
                        <PrivateServicesDesktop data={data} />
                    </div>
                ) : null}
            </div>
        </div>
    )
}
