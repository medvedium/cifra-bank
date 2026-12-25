import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
    ACCESSIBILITY_STORAGE_KEY,
    ACCESSIBILITY_STORAGE_OFF,
    ACCESSIBILITY_STORAGE_ON
} from '@/lib/accessibility'
import { useAccessibilityStore } from './accessibilityStore'

beforeEach(() => {
    localStorage.removeItem(ACCESSIBILITY_STORAGE_KEY)
    document.documentElement.removeAttribute('data-accessibility')
    useAccessibilityStore.setState({ enabled: false })
})

afterEach(() => {
    vi.restoreAllMocks()
})

describe('useAccessibilityStore', () => {
    it('начинает с выключенным состоянием', () => {
        const state = useAccessibilityStore.getState()

        expect(state.enabled).toBe(false)
    })

    it('включает режим и сохраняет предпочтение', () => {
        useAccessibilityStore.getState().setEnabled(true)

        const state = useAccessibilityStore.getState()

        expect(state.enabled).toBe(true)
        expect(localStorage.getItem(ACCESSIBILITY_STORAGE_KEY)).toBe(ACCESSIBILITY_STORAGE_ON)
        expect(document.documentElement).toHaveAttribute('data-accessibility', ACCESSIBILITY_STORAGE_ON)
    })

    it('выключает режим и удаляет корневой атрибут', () => {
        useAccessibilityStore.getState().setEnabled(true)
        useAccessibilityStore.getState().setEnabled(false)

        const state = useAccessibilityStore.getState()

        expect(state.enabled).toBe(false)
        expect(localStorage.getItem(ACCESSIBILITY_STORAGE_KEY)).toBe(ACCESSIBILITY_STORAGE_OFF)
        expect(document.documentElement).not.toHaveAttribute('data-accessibility')
    })

    it('восстанавливает включённое состояние из localStorage', () => {
        localStorage.setItem(ACCESSIBILITY_STORAGE_KEY, ACCESSIBILITY_STORAGE_ON)

        useAccessibilityStore.getState().initializeFromStorage()

        const state = useAccessibilityStore.getState()

        expect(state.enabled).toBe(true)
        expect(document.documentElement).toHaveAttribute('data-accessibility', ACCESSIBILITY_STORAGE_ON)
    })

    it('переключает режим в обе стороны', () => {
        useAccessibilityStore.getState().toggle()

        expect(useAccessibilityStore.getState().enabled).toBe(true)
        expect(localStorage.getItem(ACCESSIBILITY_STORAGE_KEY)).toBe(ACCESSIBILITY_STORAGE_ON)
        expect(document.documentElement).toHaveAttribute('data-accessibility', ACCESSIBILITY_STORAGE_ON)

        useAccessibilityStore.getState().toggle()

        expect(useAccessibilityStore.getState().enabled).toBe(false)
        expect(localStorage.getItem(ACCESSIBILITY_STORAGE_KEY)).toBe(ACCESSIBILITY_STORAGE_OFF)
        expect(document.documentElement).not.toHaveAttribute('data-accessibility')
    })

    it('остаётся выключенным, если localStorage недоступен для чтения', () => {
        vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
            throw new Error('Storage unavailable')
        })

        expect(() => useAccessibilityStore.getState().initializeFromStorage()).not.toThrow()

        const state = useAccessibilityStore.getState()

        expect(state.enabled).toBe(false)
        expect(document.documentElement).not.toHaveAttribute('data-accessibility')
    })

    it('применяет режим, даже если localStorage недоступен для записи', () => {
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new Error('Storage unavailable')
        })

        expect(() => useAccessibilityStore.getState().setEnabled(true)).not.toThrow()

        const state = useAccessibilityStore.getState()

        expect(state.enabled).toBe(true)
        expect(document.documentElement).toHaveAttribute('data-accessibility', ACCESSIBILITY_STORAGE_ON)
    })
})