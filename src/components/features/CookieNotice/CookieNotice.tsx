'use client'

import styles from './CookieNotice.module.scss'
import { CloseIcon } from '@/components/ui/Icons'
import Button from '@/components/ui/Button'
import Link from '@/components/ui/SiteLink'
import type { CookieNoticeContent } from '@/lib/content/types/shared'
import { useState, useSyncExternalStore } from 'react'
import { ENDPOINTS } from '@/lib/endpoints'

const COOKIE_CONSENT = 'cifra_cookie_consent=Y'
const COOKIE_CONSENT_EVENT = 'cookie-consent-change'

function subscribeToCookieConsent(onStoreChange: () => void) {
    window.addEventListener(COOKIE_CONSENT_EVENT, onStoreChange)
    return () => window.removeEventListener(COOKIE_CONSENT_EVENT, onStoreChange)
}

function getCookieConsent() {
    return document.cookie.split(';').some((cookie) => cookie.trim() === COOKIE_CONSENT)
}

function getServerCookieConsent() {
    return true
}

interface CookieNoticeProps {
    content: CookieNoticeContent
    appearance?: 'retail' | 'private'
}

export default function CookieNotice({ content, appearance }: CookieNoticeProps) {
    const hasConsent = useSyncExternalStore(
        subscribeToCookieConsent,
        getCookieConsent,
        getServerCookieConsent
    )
    const [dismissed, setDismissed] = useState(false)
    const isOpen = !hasConsent && !dismissed

    const closeCookie = () => {
        setDismissed(true)
    }

    const handleAccept = async () => {
        try {
            const response = await fetch(ENDPOINTS.cookie, {
                method: 'POST',
                credentials: 'same-origin'
            })

            if (!response.ok) {
                console.error('Не удалось сохранить согласие')
                return
            }
            document.cookie = `${COOKIE_CONSENT}; Max-Age=${60 * 60 * 24 * 365}; Path=/; SameSite=Lax${window.location.protocol === 'https:' ? '; Secure' : ''}`
            window.dispatchEvent(new Event(COOKIE_CONSENT_EVENT))
        } catch (error) {
            console.error(error)
        }

    }

    return isOpen ? (
        <div
            className={`js-cookies ${styles.cookies}`}
            data-appearance={appearance ?? 'retail'}
        >
            <div className={styles.header}>
                <span className={styles.title}>{content.title}</span>
                <button
                    className={styles.close}
                    onClick={closeCookie}
                    type="button"
                    aria-label="Закрыть уведомление о Cookie"
                >
                    <CloseIcon />
                </button>
            </div>
            <div className={styles.content}>
                {content.content.beforeLink}
                <Link
                    href={content.content.link.href}
                    className={styles.link}
                >
                    {content.content.link.label}
                </Link>
                {content.content.afterLink}
            </div>
            <div className={styles.footer}>
                <Button
                    type="button"
                    variant={appearance === 'private' ? 'outline' : 'contained'}
                    onClick={handleAccept}
                    className={styles.button}
                >
                    {content.button.label}
                </Button>
            </div>
        </div>
    ) : null
}
