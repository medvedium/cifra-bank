'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import type { PrivateRequestSection } from '@/lib/content/types'
import { ArrowRightLongIcon } from '@/components/ui/Icons'
import { PrivateButton, PrivateCheckbox, PrivateField } from '@/components/ui/private'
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

                <div className={styles.form}>
                    <div className={styles.fields}>
                        {content.fields.map((field) => (
                            <PrivateField
                                key={field.name}
                                name={field.name}
                                label={field.label}
                                type={field.type ?? 'text'}
                                size={isMobile ? 'S' : 'L'}
                                value={values[field.name] ?? ''}
                                onChange={(next) => setValues((prev) => ({ ...prev, [field.name]: next }))}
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
                        ))}
                    </div>

                    <div className={styles.consents}>
                        {content.consents.map((consent) => (
                            <PrivateCheckbox
                                key={consent.name}
                                name={consent.name}
                                checked={Boolean(consents[consent.name])}
                                onChange={(checked) =>
                                    setConsents((prev) => ({ ...prev, [consent.name]: checked }))
                                }
                            >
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
                            </PrivateCheckbox>
                        ))}
                    </div>

                    <PrivateButton
                        type="button"
                        variant="primary"
                        size={isMobile ? 'S' : 'L'}
                        className={styles.submit}
                    >
                        {content.submitLabel}
                        <ArrowRightLongIcon />
                    </PrivateButton>
                </div>
            </div>
        </div>
    )
}
