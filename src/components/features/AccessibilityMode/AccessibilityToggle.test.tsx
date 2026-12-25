import { fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { beforeEach, describe, expect, it } from 'vitest'
import { ACCESSIBILITY_STORAGE_KEY, ACCESSIBILITY_STORAGE_ON } from '@/lib/accessibility'
import { useAccessibilityStore } from '@/lib/stores/accessibilityStore'
import AccessibilityToggle from './AccessibilityToggle'

const LABEL = 'Версия для слабовидящих'

beforeEach(() => {
    localStorage.removeItem(ACCESSIBILITY_STORAGE_KEY)
    document.documentElement.removeAttribute('data-accessibility')
    useAccessibilityStore.setState({ enabled: false })
})

describe('AccessibilityToggle', () => {
    it('есть в серверном HTML до гидрации', () => {
        const html = renderToString(<AccessibilityToggle appearance="private" label={LABEL} />)

        expect(html).toContain(LABEL)
        expect(html).toContain('aria-pressed="false"')
    })

    it.each(['retail', 'private'] as const)(
        'в %s сохраняет подпись и меняет aria-pressed при нажатии',
        (appearance) => {
            render(<AccessibilityToggle appearance={appearance} label={LABEL} />)

            const button = screen.getByRole('button', { name: LABEL })

            expect(button).toHaveAttribute('aria-pressed', 'false')

            fireEvent.click(button)

            expect(screen.getByRole('button', { name: LABEL })).toHaveAttribute('aria-pressed', 'true')
        }
    )

    it('синхронизирует состояние между Retail- и Private-вариантами', () => {
        render(
            <>
                <AccessibilityToggle appearance="retail" label="Retail" />
                <AccessibilityToggle appearance="private" label="Private" />
            </>
        )

        fireEvent.click(screen.getByRole('button', { name: 'Retail' }))

        expect(screen.getByRole('button', { name: 'Retail' })).toHaveAttribute('aria-pressed', 'true')
        expect(screen.getByRole('button', { name: 'Private' })).toHaveAttribute('aria-pressed', 'true')
    })

    it('восстанавливает включённое состояние из localStorage', () => {
        localStorage.setItem(ACCESSIBILITY_STORAGE_KEY, ACCESSIBILITY_STORAGE_ON)

        render(<AccessibilityToggle appearance="retail" label={LABEL} />)

        expect(screen.getByRole('button', { name: LABEL })).toHaveAttribute('aria-pressed', 'true')
        expect(document.documentElement).toHaveAttribute('data-accessibility', ACCESSIBILITY_STORAGE_ON)
    })
})
