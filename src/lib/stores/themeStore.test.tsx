import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { THEME_STORAGE_KEY } from '@/lib/theme'
import { useThemeStore } from './themeStore'

beforeEach(() => {
    localStorage.removeItem(THEME_STORAGE_KEY)
    document.documentElement.removeAttribute('data-theme')
    useThemeStore.setState({ theme: 'light' })
})

afterEach(() => {
    vi.restoreAllMocks()
})

describe('useThemeStore', () => {
    it('начинает со светлой темой', () => {
        const state = useThemeStore.getState()

        expect(state.theme).toBe('light')
    })

    it('ставит тёмную тему и сохраняет предпочтение', () => {
        useThemeStore.getState().setTheme('dark')

        const state = useThemeStore.getState()

        expect(state.theme).toBe('dark')
        expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
        expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    })

    it('восстанавливает сохранённую тёмную тему', () => {
        localStorage.setItem(THEME_STORAGE_KEY, 'dark')

        useThemeStore.getState().initializeFromStorage()

        const state = useThemeStore.getState()

        expect(state.theme).toBe('dark')
        expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    })

    it('переключает тему в обе стороны', () => {
        useThemeStore.getState().toggle()

        expect(useThemeStore.getState().theme).toBe('dark')
        expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
        expect(document.documentElement).toHaveAttribute('data-theme', 'dark')

        useThemeStore.getState().toggle()

        expect(useThemeStore.getState().theme).toBe('light')
        expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
        expect(document.documentElement).toHaveAttribute('data-theme', 'light')
    })

    it.each([null, 'system', ''])(
        'оставляет текущую тему, если в хранилище %j',
        (stored) => {
            document.documentElement.dataset.theme = 'light'

            if (stored !== null) {
                localStorage.setItem(THEME_STORAGE_KEY, stored)
            }

            useThemeStore.getState().initializeFromStorage()

            expect(useThemeStore.getState().theme).toBe('light')
            expect(document.documentElement).toHaveAttribute('data-theme', 'light')
        }
    )

    it('не падает и оставляет тему, если localStorage недоступен для чтения', () => {
        document.documentElement.dataset.theme = 'light'
        vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
            throw new Error('Storage unavailable')
        })

        expect(() => useThemeStore.getState().initializeFromStorage()).not.toThrow()

        expect(useThemeStore.getState().theme).toBe('light')
        expect(document.documentElement).toHaveAttribute('data-theme', 'light')
    })

    it('применяет тему, даже если localStorage недоступен для записи', () => {
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new Error('Storage unavailable')
        })

        expect(() => useThemeStore.getState().setTheme('dark')).not.toThrow()

        expect(useThemeStore.getState().theme).toBe('dark')
        expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    })
})
