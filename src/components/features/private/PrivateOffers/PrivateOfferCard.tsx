import Image from 'next/image'
import styles from './PrivateOfferCard.module.scss'
import { PrivateButton, PrivateIcon } from '@/components/ui/private'
import { ArrowRightLongIcon } from '@/components/ui/Icons'
import type { ImageSource, PrivateOfferCardContent, PrivateOfferCta } from '@/lib/content/types'

const divider = {
    desktop: {
        src: '/assets/images/private/offers/img-private-offer-divider.svg',
        width: 81,
        height: 1
    },
    mobile: {
        src: '/assets/images/private/offers/img-private-offer-divider-mobile.svg',
        width: 57,
        height: 1
    }
} as const

function OfferCta({ cta, onClick }: { cta: PrivateOfferCta; onClick?: () => void }) {
    return (
        <PrivateButton
            href={onClick ? undefined : cta.href}
            onClick={onClick}
            target={cta.target}
            variant="textSecondary"
            className={[styles.cta, styles.ctaFace, styles.ctaLink].join(' ')}
        >
            {cta.label}
            <ArrowRightLongIcon />
        </PrivateButton>
    )
}

function Wave({
    image,
    className
}: {
    image: ImageSource
    className: string
}) {
    return (
        // eslint-disable-next-line @next/next/no-img-element -- декоративный SVG из public, размер из атрибутов файла
        <img
            src={image.src}
            alt=""
            width={image.width}
            height={image.height}
            className={className}
        />
    )
}

function Photo({
    image,
    className
}: {
    image: ImageSource
    className: string
}) {
    return (
        <Image
            src={image.src}
            alt=""
            data-accessibility-image
            width={image.width}
            height={image.height}
            sizes="(min-width: 1200px) 588px, 100vw"
            className={className}
        />
    )
}

export default function PrivateOfferCard({ card, onDetails }: { card: PrivateOfferCardContent; onDetails?: () => void }) {
    const isSavings = card.variant === 'savings'

    return (
        <article className={[styles.card, isSavings ? styles.savings : styles.metals].join(' ')}>
            <div
                className={styles.media}
                aria-hidden
                data-accessibility-image
            >
                {isSavings ? (
                    <>
                        {card.media.mobile[0] ? (
                            <Photo
                                image={card.media.mobile[0]}
                                className={styles.photoSavingsExtra}
                            />
                        ) : null}
                        <Photo
                            image={card.media.desktop}
                            className={styles.photoSavings}
                        />
                    </>
                ) : (
                    <Photo
                        image={card.media.desktop}
                        className={styles.photoMetals}
                    />
                )}
                <div className={styles.shade} />
                <Wave
                    image={card.media.waveDesktop}
                    className={[styles.wave, styles.waveDesktop, styles.waveDesktopPos].join(' ')}
                />
                <Wave
                    image={card.media.waveMobile}
                    className={[styles.wave, styles.waveMobile, styles.waveMobilePos].join(' ')}
                />
            </div>

            <div className={styles.body}>
                <div className={card.features ? styles.featuresTop : undefined}>
                    <h3
                        className={styles.cardTitle}
                        dangerouslySetInnerHTML={{ __html: card.title }}
                    />
                    {card.features ? (
                        <ul className={styles.features}>
                            {card.features.map((feature) => (
                                <li
                                    key={feature.title}
                                    className={styles.feature}
                                >
                                    <PrivateIcon
                                        name={feature.icon}
                                        className={styles.featureIcon}
                                    />
                                    <p className={styles.featureTitle}>{feature.title}</p>
                                </li>
                            ))}
                        </ul>
                    ) : null}
                </div>

                {card.rate ? (
                    <div className={styles.rateFooter}>
                        <div className={styles.rateRow}>
                            <div className={styles.rateMain}>
                                <p className={styles.rateValue}>
                                    <span className={styles.ratePrefix}>{card.rate.prefix}</span>
                                    <span className={styles.rateNumber}>{card.rate.value}</span>
                                </p>
                                <p className={styles.rateCaption}>{card.rate.caption}</p>
                            </div>
                            <div className={styles.dividerSlot}>
                                <Image
                                    src={divider.desktop.src}
                                    alt=""
                                    width={divider.desktop.width}
                                    height={divider.desktop.height}
                                    className={[styles.divider, styles.dividerDesktop].join(' ')}
                                />
                                <Image
                                    src={divider.mobile.src}
                                    alt=""
                                    width={divider.mobile.width}
                                    height={divider.mobile.height}
                                    className={[styles.divider, styles.dividerMobile].join(' ')}
                                />
                            </div>
                            <p className={styles.rateNote}>{card.rate.note}</p>
                        </div>
                        <OfferCta cta={card.cta} onClick={onDetails} />
                    </div>
                ) : (
                    <div className={styles.featuresFooter}>
                        {card.partner ? <p className={styles.partner}>{card.partner}</p> : null}
                        <OfferCta cta={card.cta} />
                    </div>
                )}
            </div>
        </article>
    )
}
