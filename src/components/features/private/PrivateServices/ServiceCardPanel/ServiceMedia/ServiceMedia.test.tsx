import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ServiceMedia from './ServiceMedia'

const media = {
    src: '/assets/video/placeholder.mp4',
    poster: '/assets/images/private/services/img-private-sport-i-krasota.png',
    title: 'Как использовать Fitmost'
}

describe('ServiceMedia', () => {
    beforeEach(() => {
        vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
        vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
    })

    afterEach(() => {
        vi.restoreAllMocks()
        document.body.style.overflow = ''
        document.body.style.paddingRight = ''
    })

    it('открывает видео и закрывает его по Escape, не отдавая клавишу дальше', () => {
        const parentEscape = vi.fn()
        document.addEventListener('keydown', parentEscape)

        render(<ServiceMedia media={media} />)
        const trigger = screen.getByRole('button', { name: 'Смотреть: Как использовать Fitmost' })
        trigger.focus()
        fireEvent.click(trigger)

        const dialog = screen.getByRole('dialog', { name: 'Как использовать Fitmost' })
        const video = dialog.querySelector('video')
        expect(video).toHaveAttribute('src', media.src)
        expect(video).toHaveAttribute('poster', media.poster)
        expect(document.body.style.overflow).toBe('hidden')
        expect(screen.getByRole('button', { name: 'Закрыть' })).toHaveFocus()

        fireEvent.keyDown(document, { key: 'Escape' })

        expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
        expect(parentEscape).not.toHaveBeenCalled()
        expect(trigger).toHaveFocus()
        expect(document.body.style.overflow).toBe('')

        document.removeEventListener('keydown', parentEscape)
    })
})
