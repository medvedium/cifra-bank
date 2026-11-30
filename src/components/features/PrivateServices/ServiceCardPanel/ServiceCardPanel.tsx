import { PrivateServiceItem } from '@/lib/content/types'
import { ServiceIcon } from '@/components/features/PrivateServices/Icons'
import { PrivateCloseIcon } from '@/components/ui/Icons'
import ServiceMedia from './ServiceMedia/ServiceMedia'

import styles from './ServiceCardPanel.module.scss'

export default function ServiceCardPanel({ item, onClose }: { item: PrivateServiceItem; onClose: () => void }) {
    return (
        <div className={styles.panel}>
            <header className={styles.header}>
                <p className={styles.title}>{item.details.title}</p>
                <button
                    type="button"
                    onClick={onClose}
                    className={styles.closeButton}
                >
                    <PrivateCloseIcon className={styles.closeIcon} />
                </button>
            </header>
            <main className={styles.main}>
                {item.details.body.kind === 'bullets' ? (
                    <ul className={`${styles.bulletsList} ${item.details.body.columns === 2 ? styles.columns_2 : ''}`}>
                        {item.details.body.items.map((bullet, index) => (
                            <li
                                key={index}
                                className={styles.bullet}
                            >
                                {bullet}
                            </li>
                        ))}
                    </ul>
                ) : (
                    <ul className={styles.featuresList}>
                        {item.details.body.items.map((feature, index) => (
                            <li
                                key={index}
                                className={styles.feature}
                            >
                                <ServiceIcon
                                    name={feature.icon}
                                    className={styles.featureIcon}
                                />
                                <div className={styles.featureContent}>
                                    {feature.title && <p className={styles.featureTitle}>{feature.title}</p>}
                                    {feature.text && <p className={styles.featureText}>{feature.text}</p>}
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
                {item.details.informer && <div className={styles.informer}>{item.details.informer}</div>}
                {item.details.contacts && (
                    <div className={styles.contacts}>
                        {item.details.contacts.phone && (
                            <a
                                href={`tel:${item.details.contacts.phone}`}
                                className={styles.contactsLink}
                            >
                                {item.details.contacts.phone}
                            </a>
                        )}
                        {item.details.contacts.email && (
                            <a
                                href={`mailto:${item.details.contacts.email}`}
                                className={styles.contactsLink}
                            >
                                {item.details.contacts.email}
                            </a>
                        )}
                    </div>
                )}
                {item.details.media && <ServiceMedia media={item.details.media} />}
            </main>
        </div>
    )
}
