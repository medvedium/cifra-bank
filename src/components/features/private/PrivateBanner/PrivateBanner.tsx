import type { CSSProperties } from 'react'
import type { PrivateBannerContent } from '@/lib/content/types/private'
import styles from './PrivateBanner.module.scss'

export default function PrivateBanner({ content }: { content: PrivateBannerContent }) {
    const background = {
        '--banner-mobile-image': `url(${JSON.stringify(content.image.mobile)})`,
        '--banner-desktop-image': `url(${JSON.stringify(content.image.desktop)})`
    } as CSSProperties

    return (
        <div className={styles.banner} style={background}>
            <div className={`container ${styles.content}`}>
                <div className={styles.intro}>
                    <h2 className={styles.title}>{content.title}</h2>
                    <p className={styles.subtitle}>{content.subtitle}</p>
                </div>
                <p className={styles.description}>{content.description}</p>
            </div>
        </div>
    )
}