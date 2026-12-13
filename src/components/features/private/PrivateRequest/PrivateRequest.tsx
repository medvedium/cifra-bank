'use client'

import Image from 'next/image'
import type { PrivateRequestSection } from '@/lib/content/types'
import styles from './PrivateRequest.module.scss'

type Props = {
    content: PrivateRequestSection
}

export default function PrivateRequest({ content }: Props) {

    return (
        <div className={styles.root}>
            <Image
                className={styles.decoLeft}
                src={content.decor.left}
                alt=""
                width={522}
                height={699}
                aria-hidden
            />
            <Image
                className={styles.decoRight}
                src={content.decor.right}
                alt=""
                width={600}
                height={699}
                aria-hidden
            />

            <div className={styles.inner}>
                <div className={styles.heading}>
                    <h2 className={styles.title}>{content.title}</h2>
                    <p className={styles.description}>{content.description}</p>
                </div>

            </div>
        </div>
    )
}
