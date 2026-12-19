import { PrivateLeftArrowIcon, PrivateRightArrowIcon } from '@/components/ui/private'
import styles from './SwiperNav.module.scss'

export default function SwiperNav({
    progress,
    isPrevDisabled,
    isNextDisabled,
    onPrev,
    onNext,
    inset
}: {
    progress: number
    isPrevDisabled: boolean
    isNextDisabled: boolean
    onPrev: () => void
    onNext: () => void
    inset?: boolean
}) {
    return (
        <div className={`${styles.controls} ${inset ? styles.inset : ''}`}>
            <button
                className={styles.prev}
                type="button"
                aria-label="Назад"
                onClick={onPrev}
                disabled={isPrevDisabled}
            >
                <PrivateLeftArrowIcon />
            </button>
            <div className={styles.progressBar}>
                <div
                    className={styles.progressBarFill}
                    style={{ width: `${progress * 100}%` }}
                />
            </div>
            <button
                className={styles.next}
                type="button"
                aria-label="Вперёд"
                onClick={onNext}
                disabled={isNextDisabled}
            >
                <PrivateRightArrowIcon />
            </button>
        </div>
    )
}
