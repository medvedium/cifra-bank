import Image from 'next/image'
import type { PrivateServiceItem } from '@/lib/content/types'
import styles from './ServiceCover.module.scss'

export default function ServiceCover({ item }: { item: PrivateServiceItem }) {
    const cover = item.cover.desktop.src ? item.cover.desktop : item.cover.mobile

    return (
        <div className={styles.cover}>
            <Image
                src={cover.src}
                alt=""
                data-accessibility-image
                width={cover.width}
                height={cover.height}
                className={styles.photo}
            />
            <div className={styles.text}>
                <p className={styles.title}>{item.title}</p>
                <p className={styles.subtitle}>{item.description}</p>
            </div>
            {item.logo && (
                <Image
                    src={item.logo.src}
                    alt=""
                    width={item.logo.width}
                    height={item.logo.height}
                    className={styles.logo}
                />
            )}
        </div>
    )
}
