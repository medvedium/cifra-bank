'use client'

import styles from './PrivateCards.module.scss'
import { PrivateCardsSection } from '@/lib/content/types'
import Image from 'next/image'
import Button from '@/components/ui/Button'
import { ArrowRightLongIcon } from '@/components/ui/Icons'
import { PrivateIcon } from '@/components/features/PrivateIcons'
import { useIsMobile } from '@/lib/hooks'

interface PrivateCardsProps {
    content: PrivateCardsSection
}

export default function PrivateCards({ content }: PrivateCardsProps) {
    const isMobile = useIsMobile()

    return (
        <div className={styles.wrapper}>
            <div className={styles.image}>
                <Image
                    src={content.image.src}
                    alt={content.image.alt ?? ''}
                    width={content.image.width}
                    height={content.image.height}
                />
            </div>
            <div className={styles.content}>
                <h2
                    className={styles.title}
                    dangerouslySetInnerHTML={{ __html: content.title }}
                />
                <ul className={styles.list}>
                    {content.features.map((feature) => (
                        <li
                            key={feature.icon}
                            className={styles.feature}
                        >
                            <PrivateIcon
                                name={feature.icon}
                                className={styles.icon}
                            />
                            {feature.title}
                        </li>
                    ))}
                    <li className={styles.buttonBlock}>
                        <Button
                            variant={'outline'}
                            color={'primary'}
                            href={content.cta.href}
                            className={styles.button}
                            size={isMobile ? 'medium' : 'large'}
                        >
                            {content.cta.label}
                            <ArrowRightLongIcon />
                        </Button>
                    </li>
                </ul>
            </div>
        </div>
    )
}
