'use client'

import Image from 'next/image'
import type { PrivateRequestSection } from '@/lib/content/types'
import Form from '@/components/forms/Form'
import { PrivateButton, PrivateCheckbox, PrivateField, PrivateRightArrowIcon } from '@/components/ui/private'
import styles from './PrivateRequest.module.scss'
import type { FormContent } from '@/lib/forms/types'

type Props = {
    content: PrivateRequestSection
    form: FormContent
}

export default function PrivateRequest({ content, form }: Props) {
    return (
        <div className={styles.root}>
            <Image
                className={styles.decoLeft}
                src={content.decor.left}
                alt=""
                width={522}
                height={699}
                aria-hidden
                data-accessibility-image
            />
            <Image
                className={styles.decoRight}
                src={content.decor.right}
                alt=""
                width={600}
                height={699}
                aria-hidden
                data-accessibility-image
            />

            <div className={styles.inner}>
                <div className={styles.heading}>
                    <h2 className={styles.title}>{content.title}</h2>
                    <p className={styles.description}>{content.description}</p>
                </div>
                <Form
                    formId={content.formId}
                    propsForm={form}
                    Field={PrivateField}
                    Checkbox={PrivateCheckbox}
                    Button={PrivateButton}
                    submitIcon={<PrivateRightArrowIcon />}
                    classNames={{
                        form: styles.form,
                        fields: styles.fields,
                        consents: styles.consents,
                        consentLink: styles.consentLink,
                        submit: styles.submit
                    }}
                />
            </div>
        </div>
    )
}
