'use client'

import styles from './PrivateServices.module.scss'
import type { PrivateService } from '@/lib/content/types'
import { useIsMobile } from './useIsMobile'
import PrivateServicesMobile from './PrivateServicesMobile/PrivateServicesMobile'
import PrivateServicesDesktop from './PrivateServicesDesktop/PrivateServicesDesktop'

export default function PrivateServices({ data }: { data: PrivateService }) {
    const isMobile = useIsMobile()

    return (
        <div className="container">
            <h2 className={`text-h2 ${styles.title}`}>{data.title}</h2>
            <p className={`text-t1 ${styles.subtitle}`}>{data.subtitle}</p>

            <div className={styles.services}>
                {isMobile ? (
                    <PrivateServicesMobile data={data} />
                ) : (
                    <PrivateServicesDesktop data={data} />
                )}
            </div>
        </div>
    )
}
