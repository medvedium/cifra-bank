'use client'

import { useState } from 'react'
import Image from 'next/image'
import Breadcrumbs from '@/components/ui/Breadcrumbs'
import { PrivateRightArrowIcon } from '@/components/ui/private'
import type { PrivatePartner } from '@/lib/content/types'
import styles from './PrivatePartnerDetails.module.scss'

type Props = {
    partners: PrivatePartner[]
    description: string
    websiteLabel: string
    detailsLabel: string
}

export default function PrivatePartnerDetails({ partners, description, websiteLabel, detailsLabel }: Props) {
    const [openPartnerIndex, setOpenPartnerIndex] = useState<number | null>(0)
    const isMultiple = partners.length > 1
    const pagePartner = partners[0]

    return (
        <section className={styles.hero} data-partner={pagePartner.slug}>
            <div className={styles.cover}>
                <Image
                    className={styles.coverImage}
                    src={pagePartner.cover}
                    alt=""
                    data-accessibility-image
                    fill
                    preload
                    sizes="(min-width: 1440px) 50vw, (min-width: 768px) 52vw, 100vw"
                />
            </div>

            <div className={styles.inner}>
                <div className={styles.breadcrumbs}>
                    <Breadcrumbs
                        wide={false}
                        showAll
                        items={[
                            { label: 'Главная', href: '/private-banking' },
                            { label: 'Партнеры', href: '/private-banking#partners' },
                            { label: pagePartner.title }
                        ]}
                    />
                </div>

                <header className={styles.heading}>
                    <h1 className={styles.title}>{pagePartner.title}</h1>
                    <p className={styles.description}>{description}</p>
                </header>

                <div className={styles.partnerCards}>
                    {partners.map((partner, index) => {
                        const panelId = `${partner.slug}-partner-details-${index}`
                        const servicesTitleId = `${partner.slug}-services-title-${index}`
                        const isOpen = !isMultiple || openPartnerIndex === index

                        return (
                            <article
                                className={styles.card}
                                key={`${partner.slug}-${partner.partnerName}-${index}`}
                            >
                                <div className={styles.logoBadge} aria-hidden="true">
                                    <Image
                                        className={styles.logo}
                                        src={partner.logo}
                                        alt=""
                                        width={130}
                                        height={130}
                                        sizes="(min-width: 992px) 130px, 64px"
                                    />
                                </div>

                                <div className={styles.cardContent}>
                                    <h2 className={styles.partnerName}>{partner.partnerName}</h2>
                                    <div className={styles.partnerDescription}>
                                        {partner.details.description.map((paragraph, paragraphIndex) => (
                                            <p key={`${paragraphIndex}-${paragraph}`}>{paragraph}</p>
                                        ))}
                                    </div>

                                    {isMultiple && (
                                        <button
                                            className={styles.detailsToggle}
                                            type="button"
                                            aria-expanded={isOpen}
                                            aria-controls={panelId}
                                            onClick={() => setOpenPartnerIndex(isOpen ? null : index)}
                                        >
                                            {detailsLabel}
                                        </button>
                                    )}

                                    <div className={styles.detailsPanel} id={panelId} hidden={!isOpen}>
                                        <div className={styles.services}>
                                            <h3 className={styles.servicesTitle} id={servicesTitleId}>
                                                {partner.details.listTitle}
                                            </h3>
                                            <ol className={styles.servicesList} aria-labelledby={servicesTitleId}>
                                                {partner.details.items.map((item, itemIndex) => (
                                                    <li className={styles.service} key={`${itemIndex}-${item}`}>
                                                        <span className={styles.serviceNumber} aria-hidden="true">
                                                            {itemIndex + 1}
                                                        </span>
                                                        <span>{item}</span>
                                                    </li>
                                                ))}
                                            </ol>
                                        </div>

                                        <a
                                            className={styles.partnerLink}
                                            href={partner.details.websiteUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            <span>{websiteLabel}</span>
                                            <PrivateRightArrowIcon className={styles.partnerLinkIcon} />
                                        </a>
                                    </div>
                                </div>
                            </article>
                        )
                    })}
                </div>
            </div>
        </section>
    )
}