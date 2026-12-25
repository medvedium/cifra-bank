'use client'

import { createPortal } from 'react-dom'
import { useCallback, useEffect, useId, type ReactNode } from 'react'
import { useIsClient } from '@/lib/hooks'
import { PrivateCloseIcon } from '@/components/ui/private'
import type { FormResultKind } from '@/lib/forms/types'
import styles from './FormDialog.module.scss'

export type FormDialogKind = FormResultKind | 'pending' | 'sms'

let bodyScrollLockCount = 0
let previousBodyStyles: Pick<CSSStyleDeclaration, 'overflow' | 'position' | 'top' | 'left' | 'right' | 'width' | 'paddingRight'> | null = null
let lockedScrollY = 0
const bodyScrollLockReleases = new Map<string, () => void>()

function releaseBodyScrollLock(id: string) {
    const release = bodyScrollLockReleases.get(id)
    if (!release) return
    bodyScrollLockReleases.delete(id)
    release()
}

function restoreLockedScroll(scrollY: number) {
    if (scrollY === 0) return
    const root = document.documentElement
    const previousScrollBehavior = root.style.scrollBehavior
    root.style.scrollBehavior = 'auto'
    window.scrollTo(0, scrollY)
    root.style.scrollBehavior = previousScrollBehavior
}

function restoreBodyScroll() {
    if (bodyScrollLockCount !== 0 || !previousBodyStyles) return
    const body = document.body
    const scrollY = lockedScrollY
    body.style.overflow = previousBodyStyles.overflow
    body.style.position = previousBodyStyles.position
    body.style.top = previousBodyStyles.top
    body.style.left = previousBodyStyles.left
    body.style.right = previousBodyStyles.right
    body.style.width = previousBodyStyles.width
    body.style.paddingRight = previousBodyStyles.paddingRight
    previousBodyStyles = null
    lockedScrollY = 0
    restoreLockedScroll(scrollY)
}

function lockBodyScroll() {
    const body = document.body
    const scrollbarWidth = Math.max(0, window.innerWidth - document.documentElement.clientWidth)
    const currentPaddingRight = Number.parseFloat(window.getComputedStyle(body).paddingRight) || 0
    previousBodyStyles = {
        overflow: body.style.overflow,
        position: body.style.position,
        top: body.style.top,
        left: body.style.left,
        right: body.style.right,
        width: body.style.width,
        paddingRight: body.style.paddingRight
    }
    lockedScrollY = window.scrollY
    body.style.position = 'fixed'
    body.style.top = `-${lockedScrollY}px`
    body.style.left = '0'
    body.style.right = '0'
    body.style.width = 'auto'
    body.style.paddingRight = `${currentPaddingRight + scrollbarWidth}px`
    body.style.overflow = 'hidden'
}

function acquireBodyScrollLock() {
    if (bodyScrollLockCount === 0 && !previousBodyStyles) lockBodyScroll()
    bodyScrollLockCount += 1
    let released = false

    return () => {
        if (released) return
        released = true
        bodyScrollLockCount -= 1
        if (bodyScrollLockCount === 0) queueMicrotask(restoreBodyScroll)
    }
}

type FormDialogProps = {
    kind: FormDialogKind
    labelledBy: string
    describedBy?: string
    onClose?: () => void
    children: ReactNode | ((releaseScrollLock: () => void) => ReactNode)
}

export default function FormDialog({ kind, labelledBy, describedBy, onClose, children }: FormDialogProps) {
    const isClient = useIsClient()
    const lockId = useId()

    useEffect(() => {
        if (!isClient) return
        const releaseLock = acquireBodyScrollLock()
        bodyScrollLockReleases.set(lockId, releaseLock)
        return () => {
            releaseBodyScrollLock(lockId)
        }
    }, [isClient, lockId])

    const releaseScrollLock = useCallback(() => releaseBodyScrollLock(lockId), [lockId])
    const closeDialog = useCallback(() => {
        releaseScrollLock()
        onClose?.()
    }, [onClose, releaseScrollLock])

    if (!isClient) return null

    return createPortal(
        <div
            className={styles.overlay}
            data-form-dialog={kind}
        >
            <div
                className={styles.panel}
                data-kind={kind === 'success' || kind === 'error' ? 'result' : kind}
                role="dialog"
                aria-modal="true"
                aria-labelledby={labelledBy}
                aria-describedby={describedBy}
                aria-busy={kind === 'pending' || undefined}
            >
                {onClose ? (
                    <button
                        type="button"
                        className={styles.close}
                        onClick={closeDialog}
                        aria-label="Закрыть"
                    >
                        <PrivateCloseIcon />
                    </button>
                ) : null}
                {typeof children === 'function' ? children(releaseScrollLock) : children}
            </div>
        </div>,
        document.body
    )
}
