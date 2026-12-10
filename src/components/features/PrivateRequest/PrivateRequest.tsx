'use client'

import { useState } from 'react'
import Link from 'next/link'
import type { PrivateRequestSection } from '@/lib/content/types'
import Button from '@/components/ui/Button'
import { ArrowRightLongIcon } from '@/components/ui/Icons'
import { useIsMobile } from '@/lib/hooks'
import styles from './PrivateRequest.module.scss'

type Props = {
    content: PrivateRequestSection
}

export default function PrivateRequest({ content }: Props) {
    const isMobile = useIsMobile()
    const [values, setValues] = useState<Record<string, string>>(() =>
        Object.fromEntries(content.fields.map((field) => [field.name, '']))
    )
    const [consents, setConsents] = useState<Record<string, boolean>>(() =>
        Object.fromEntries(content.consents.map((item) => [item.name, Boolean(item.defaultChecked)]))
    )

    return (
        <div className={styles.root}>
            <img
                className={styles.decoLeft}
                src={content.decor.left}
                alt=""
                width={522}
                height={699}
                aria-hidden
            />
            <img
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

                <div className={styles.form}>
                    <div className={styles.fields}>
                        {content.fields.map((field) => {
                            const value = values[field.name] ?? ''
                            const filled = value.trim().length > 0

                            return (
                                <label
                                    key={field.name}
                                    className={`${styles.field}${filled ? ` ${styles.fieldFilled}` : ''}`}
                                >
                                    <span className={styles.fieldLabel}>{field.label}</span>
                                    <input
                                        className={styles.fieldInput}
                                        name={field.name}
                                        type={field.type ?? 'text'}
                                        value={value}
                                        placeholder={field.label}
                                        onChange={(event) =>
                                            setValues((prev) => ({
                                                ...prev,
                                                [field.name]: event.target.value
                                            }))
                                        }
                                        autoComplete={
                                            field.name === 'firstname'
                                                ? 'name'
                                                : field.name === 'tel'
                                                  ? 'tel'
                                                  : field.name === 'email'
                                                    ? 'email'
                                                    : undefined
                                        }
                                    />
                                </label>
                            )
                        })}
                    </div>

                    <div className={styles.consents}>
                        {content.consents.map((consent) => {
                            const checked = Boolean(consents[consent.name])

                            return (
                                <label
                                    key={consent.name}
                                    className={styles.consent}
                                >
                                    <input
                                        className={styles.consentInput}
                                        type="checkbox"
                                        name={consent.name}
                                        checked={checked}
                                        onChange={(event) =>
                                            setConsents((prev) => ({
                                                ...prev,
                                                [consent.name]: event.target.checked
                                            }))
                                        }
                                    />
                                    <img
                                        className={styles.consentBox}
                                        src={
                                            checked
                                                ? '/assets/images/private/request/checkbox-checked.svg'
                                                : '/assets/images/private/request/checkbox.svg'
                                        }
                                        alt=""
                                        width={24}
                                        height={24}
                                        aria-hidden
                                    />
                                    <span className={styles.consentText}>
                                        {consent.parts.map((part, index) =>
                                            part.href ? (
                                                <Link
                                                    key={`${consent.name}-${index}`}
                                                    href={part.href}
                                                    className={styles.consentLink}
                                                    onClick={(event) => event.stopPropagation()}
                                                >
                                                    {part.text}
                                                </Link>
                                            ) : (
                                                <span key={`${consent.name}-${index}`}>{part.text}</span>
                                            )
                                        )}
                                    </span>
                                </label>
                            )
                        })}
                    </div>

                    <Button
                        type="button"
                        variant="outline"
                        color="primary"
                        size={isMobile ? 'medium' : 'large'}
                        className={styles.submit}
                    >
                        {content.submitLabel}
                        <ArrowRightLongIcon />
                    </Button>
                </div>
            </div>
        </div>
    )
}
