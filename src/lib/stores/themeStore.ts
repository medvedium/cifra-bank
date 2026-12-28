import { create } from 'zustand'
import { isThemeName, THEME_STORAGE_KEY, type ThemeName } from '@/lib/theme'

interface ThemeState {
    theme: ThemeName
    initializeFromStorage: () => void
    setTheme: (theme: ThemeName) => void
    toggle: () => void
}

function applyThemeAttribute(theme: ThemeName) {
    if (typeof document === 'undefined' || !document.documentElement) return

    document.documentElement.dataset.theme = theme
}

function readStoredTheme(): ThemeName | null {
    if (typeof window === 'undefined') return null

    try {
        const stored = window.localStorage.getItem(THEME_STORAGE_KEY)
        return isThemeName(stored) ? stored : null
    } catch {
        return null
    }
}

function storeTheme(theme: ThemeName) {
    if (typeof window === 'undefined') return

    try {
        window.localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {}
}

export const useThemeStore = create<ThemeState>((set, get) => ({
    theme: 'light',
    initializeFromStorage: () => {
        const stored = readStoredTheme()
        if (!stored) return

        applyThemeAttribute(stored)
        set({ theme: stored })
    },
    setTheme: (theme) => {
        set({ theme })
        storeTheme(theme)
        applyThemeAttribute(theme)
    },
    toggle: () => {
        const { theme, setTheme } = get()
        setTheme(theme === 'dark' ? 'light' : 'dark')
    }
}))
