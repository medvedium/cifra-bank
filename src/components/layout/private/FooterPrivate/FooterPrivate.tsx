import Link from 'next/link'
import { getFooter } from '@/lib/content/loader'
import { OnlineCallIcon, VisuallyImpairedIcon } from '@/components/ui/Icons'
import LogoPrivate from '@/components/ui/LogoPrivate'
import { PrivateButton } from '@/components/ui/private'
import styles from './FooterPrivate.module.scss'

export default async function FooterPrivate() {
    const footer = await getFooter()
    const bankLinks = footer.nav.secondary.find((group) => group.title === 'О банке')?.columns.flat() ?? []

    return (
        <footer className={styles.footer}>
            <div className={`container ${styles.inner}`}>
                <div className={styles.intro}>
                    <p className={styles.eyebrow}>Откройте дверь в новую реальность вместе с Цифра Private Banking</p>
                    <h2 className={styles.title}>Будьте на шаг впереди</h2>
                    <PrivateButton
                        className={styles.consultation}
                        variant="outlineOnDark"
                        size="L"
                        href="/private-banking#request"
                    >
                        Получить консультацию
                    </PrivateButton>
                </div>

                <div className={styles.content}>
                    <nav aria-label="О банке">
                        <h3 className={styles.navTitle}>О банке</h3>
                        <ul className={styles.links}>
                            {bankLinks.map(({ label, href }) => (
                                <li key={href}>
                                    <Link
                                        className={styles.link}
                                        href={href}
                                    >
                                        {label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    <div className={styles.contacts}>
                        <ul className={styles.phones}>
                            {footer.phones.map(({ label, href }) => (
                                <li key={href}>
                                    <a
                                        className={styles.phone}
                                        href={href}
                                    >
                                        {label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                        <PrivateButton
                            className={styles.onlineCall}
                            type="button"
                            variant="outlineOnDark"
                            size="S"
                        >
                            <OnlineCallIcon className={styles.icon} />
                            {footer.onlineCall.label}
                        </PrivateButton>
                    </div>
                </div>

                <Link
                    className={styles.logo}
                    href="/private-banking"
                    aria-label="Цифра Private Banking — на главную"
                >
                    <LogoPrivate />
                </Link>

                <div className={styles.divider} />

                <div className={styles.bottom}>
                    <p className={styles.legal}>
                        © ООО «Цифра банк»
                        <br />
                        Лицензия на осуществление банковских операций №1143
                        <br />
                        <Link href="/personal-data-policy">Политика обработки персональных данных</Link>
                    </p>
                    <PrivateButton
                        className={styles.accessibility}
                        variant="outlineOnDark"
                        size="L"
                    >
                        <VisuallyImpairedIcon />
                        {footer.accessibility.offLabel}
                    </PrivateButton>
                </div>
            </div>
        </footer>
    )
}
