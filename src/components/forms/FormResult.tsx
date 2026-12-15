'use client'

import Link from 'next/link'
import { useId } from 'react'
import FormDialog from '@/components/forms/FormDialog'
import dialogStyles from './FormDialog.module.scss'
import styles from './FormResult.module.scss'
import type { FormResultAction } from '@/lib/forms/types'
import type { FormResultProps } from '@/components/forms/kit'
import { ResultErrorIcon, ResultSuccessIcon } from '@/components/features/private/PrivateIcons'

export default function FormResult({ kind, view, onClose, onRetry, Button }: FormResultProps) {
    const id = useId()
    const titleId = `form-result-title-${id}`
    const descriptionId = view.description ? `form-result-desc-${id}` : undefined
    const Icon = kind === 'success' ? ResultSuccessIcon : ResultErrorIcon

    return (
        <FormDialog kind={kind} labelledBy={titleId} describedBy={descriptionId} onClose={onClose}>
            {(releaseScrollLock) => (
                <div className={styles.root}>
                    <div className={styles.body}>
                        {view.html ? (
                            <div
                                id={titleId}
                                className={styles.html}
                                dangerouslySetInnerHTML={{ __html: view.html }}
                            />
                        ) : (
                            <>
                                <Icon className={styles.icon} />
                                <div className={styles.copy}>
                                    <h2
                                        id={titleId}
                                        className={styles.title}
                                    >
                                        {view.title}
                                    </h2>
                                    {view.description ? (
                                        <div
                                            id={descriptionId}
                                            className={styles.description}
                                            dangerouslySetInnerHTML={{ __html: view.description }}
                                        />
                                    ) : null}
                                    {view.informer ? (
                                        <p
                                            className={dialogStyles.informer}
                                            data-informer={view.informer.tone ?? 'info'}
                                        >
                                            {view.informer.text}
                                        </p>
                                    ) : null}
                                    {view.links?.length ? (
                                        <ul className={dialogStyles.links}>
                                            {view.links.map((link) => (
                                                <li key={`${link.href}-${link.text}`}>
                                                    <Link href={link.href}>{link.text}</Link>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : null}
                                </div>
                            </>
                        )}
                    </div>
                    {view.actions?.length ? (
                        <div className={styles.action}>
                            {view.actions.map((action, index) => (
                                <ResultAction
                                    key={`${action.label}-${index}`}
                                    action={action}
                                    Button={Button}
                                    onClose={onClose}
                                    onRetry={onRetry}
                                    releaseScrollLock={releaseScrollLock}
                                />
                            ))}
                        </div>
                    ) : null}
                </div>
            )}
        </FormDialog>
    )
}

function ResultAction({
    action,
    Button,
    onClose,
    onRetry,
    releaseScrollLock
}: {
    action: FormResultAction
    Button: FormResultProps['Button']
    onClose: () => void
    onRetry: () => void
    releaseScrollLock: () => void
}) {
    if (action.href) {
        return (
            <Button
                type="button"
                href={action.href}
                onClick={() => {
                    releaseScrollLock()
                    onClose()
                }}
            >
                {action.label}
            </Button>
        )
    }

    return (
        <Button
            type="button"
            onClick={() => {
                releaseScrollLock()
                if (action.action === 'retry') onRetry()
                else onClose()
            }}
        >
            {action.label}
        </Button>
    )
}
