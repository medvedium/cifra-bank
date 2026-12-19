import Image from 'next/image'
import type { PrivateServiceItem } from '@/lib/content/types'
import { PrivatePlayIcon } from '@/components/ui/private'
import styles from './ServiceMedia.module.scss'

type ServiceMediaData = NonNullable<PrivateServiceItem['details']['media']>

export default function ServiceMedia({ media }: { media: ServiceMediaData }) {
    function handlePlay() {
        // TODO: плеер / модалка по media.src
    }

    return (
        <button
            type="button"
            className={styles.media}
            onClick={handlePlay}
            aria-label={media.title ? `Смотреть: ${media.title}` : 'Смотреть видео'}
        >
            <Image
                src={media.poster}
                alt=""
                fill
                sizes="(max-width: 990px) 100vw, 600px"
                className={styles.poster}
            />
            <span
                className={styles.shade}
                aria-hidden
            />
            <span
                className={styles.play}
                aria-hidden
            >
                <PrivatePlayIcon className={styles.playIcon} />
            </span>
            {media.title && <span className={styles.title}>{media.title}</span>}
        </button>
    )
}
