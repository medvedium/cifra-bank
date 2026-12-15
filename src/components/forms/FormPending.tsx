'use client'

import { useId } from 'react'
import FormDialog from '@/components/forms/FormDialog'
import styles from './FormDialog.module.scss'
import resultStyles from './FormResult.module.scss'
import type { FormPendingProps } from '@/components/forms/kit'

export default function FormPending({ view }: FormPendingProps) {
    const id = useId()
    const titleId = `form-pending-title-${id}`
    const descriptionId = `form-pending-desc-${id}`

    return (
        <FormDialog
            kind="pending"
            labelledBy={titleId}
            describedBy={view.description ? descriptionId : undefined}
        >
            <div className={resultStyles.root}>
                <span
                    className={styles.spinner}
                    aria-hidden
                />
                <div className={resultStyles.copy}>
                    <p
                        id={titleId}
                        className={resultStyles.title}
                    >
                        {view.title ?? 'Подождите'}
                    </p>
                    {view.description ? (
                        <p
                            id={descriptionId}
                            className={resultStyles.description}
                        >
                            {view.description}
                        </p>
                    ) : null}
                </div>
            </div>
        </FormDialog>
    )
}
