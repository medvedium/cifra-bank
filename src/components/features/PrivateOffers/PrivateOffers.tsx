'use client'

import { useState } from 'react'
import styles from './PrivateOffers.module.scss'
import PrivateOfferCard from './PrivateOfferCard'
import PrivateSavingsModal from './PrivateSavingsModal'
import type { PrivateOffersSection } from '@/lib/content/types'

export interface PrivateOffersProps {
    content: PrivateOffersSection
}

export default function PrivateOffers({ content }: PrivateOffersProps) {
    const [details, setDetails] = useState<PrivateOffersSection['items'][number]['details']>()
    return (
        <div className={styles.root}>
            <header className={styles.header}>
                <h2 className={styles.title}>{content.title}</h2>
                <p className={styles.subtitle}>{content.subtitle}</p>
            </header>
            <ul className={styles.list}>
                {content.items.map((item) => (
                    <li
                        key={item.id}
                        className={styles.item}
                    >
                        <PrivateOfferCard card={item} onDetails={item.details ? () => setDetails(item.details) : undefined} />
                    </li>
                ))}
            </ul>
            {details && (
                <PrivateSavingsModal
                    details={details}
                    onClose={() => setDetails(undefined)}
                />
            )}
        </div>
    )
}
