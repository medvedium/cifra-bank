'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import type { PrivateServiceItem } from '@/lib/content/types'
import { PrivateCloseIcon, PrivatePlayIcon } from '@/components/ui/private'
import { useIsClient } from '@/lib/hooks'
import styles from './ServiceMedia.module.scss'

type ServiceMediaData = NonNullable<PrivateServiceItem['details']['media']>

export default function ServiceMedia({ media }: { media: ServiceMediaData }) {
    const isClient = useIsClient()
    const [open, setOpen] = useState(false)
    const closeRef = useRef<HTMLButtonElement>(null)
    const videoRef = useRef<HTMLVideoElement>(null)
    const title = media.title ? `Смотреть: ${media.title}` : 'Смотреть видео'

    useEffect(() => {
        if (!open) return

        const previousOverflow = document.body.style.overflow
        const previousPaddingRight = document.body.style.paddingRight
        const previousFocus = document.activeElement as HTMLElement | null
        const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth
        if (scrollbarWidth > 0) {
            const paddingRight = parseFloat(window.getComputedStyle(document.body).paddingRight) || 0
            document.body.style.paddingRight = `${paddingRight + scrollbarWidth}px`
        }
        document.body.style.overflow = 'hidden'
        closeRef.current?.focus()

        const video = videoRef.current
        void video?.play()?.catch(() => {
            // Автозапуск может быть запрещён браузером: остаются штатные controls.
        })

        function onKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                event.stopImmediatePropagation()
                setOpen(false)
                return
            }
            if (event.key !== 'Tab') return

            const dialog = closeRef.current?.closest('[role="dialog"]')
            const controls = dialog?.querySelectorAll<HTMLElement>('button, video')
            if (!controls?.length) return
            const first = controls[0]
            const last = controls[controls.length - 1]
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault()
                last.focus()
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault()
                first.focus()
            }
        }

        document.addEventListener('keydown', onKeyDown, true)
        return () => {
            video?.pause()
            if (video) video.currentTime = 0
            document.body.style.overflow = previousOverflow
            document.body.style.paddingRight = previousPaddingRight
            document.removeEventListener('keydown', onKeyDown, true)
            previousFocus?.focus()
        }
    }, [open])

    return (
        <>
            <button
                type="button"
                className={styles.media}
                onClick={() => setOpen(true)}
                aria-label={title}
            >
                <Image
                    src={media.poster}
                    alt=""
                    data-accessibility-image
                    fill
                    sizes="(max-width: 990px) 100vw, 600px"
                    className={styles.poster}
                />
                <span
                    className={styles.shade}
                    aria-hidden
                    data-accessibility-image
                />
                <span
                    className={styles.play}
                    aria-hidden
                >
                    <PrivatePlayIcon className={styles.playIcon} />
                </span>
                {media.title && <span className={styles.title}>{media.title}</span>}
            </button>

            {open && isClient
                ? createPortal(
                      <div
                          className={styles.modal}
                          onClick={() => setOpen(false)}
                      >
                          <div
                              className={styles.dialog}
                              role="dialog"
                              aria-modal="true"
                              aria-label={media.title || 'Видео'}
                              onClick={(event) => event.stopPropagation()}
                          >
                              <button
                                  ref={closeRef}
                                  type="button"
                                  className={styles.close}
                                  onClick={() => setOpen(false)}
                                  aria-label="Закрыть"
                              >
                                  <PrivateCloseIcon />
                              </button>
                              <video
                                  ref={videoRef}
                                  className={styles.video}
                                  src={media.src}
                                  poster={media.poster}
                                  controls
                                  playsInline
                                  preload="metadata"
                              />
                          </div>
                      </div>,
                      document.body
                  )
                : null}
        </>
    )
}
