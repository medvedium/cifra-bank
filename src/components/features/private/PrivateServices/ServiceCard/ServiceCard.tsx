import Image from 'next/image'
import type { PrivateServiceItem } from '@/lib/content/types'
import { PrivateIcon } from '@/components/ui/private'
import { MaximizeIcon } from '@/components/ui/Icons'
import styles from './ServiceCard.module.scss'

export default function ServiceCard({
    item,
    variant,
    isActive,
    onSelect
}: {
    item: PrivateServiceItem
    variant?: 'mobile'
    isActive?: boolean
    onSelect: (slug: string) => void
}) {
    return (
        <button
            className={`${styles.card} ${variant === 'mobile' ? styles.isMobile : ''}`}
            type="button"
            aria-expanded={Boolean(isActive)}
            onClick={() => onSelect(item.slug)}
        >
            <Image
                src={item.cover.mobile.src}
                alt=""
                data-accessibility-image
                width={item.cover.mobile.width}
                height={item.cover.mobile.height}
                className={styles.coverImage}
            />
            <div
                className={styles.shade}
                aria-hidden
                data-accessibility-image
            />
            <PrivateIcon
                name={item.icon}
                className={styles.icon}
            />
            <div className={styles.content}>
                <p className={styles.title}>
                    {item.title}
                    <MaximizeIcon className={styles.maximizeIcon} />
                </p>
                <p className={styles.subtitle}>{item.description}</p>
            </div>
        </button>
    )
}
