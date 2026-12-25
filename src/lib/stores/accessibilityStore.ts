import { create } from 'zustand'
import {
    ACCESSIBILITY_STORAGE_KEY,
    ACCESSIBILITY_STORAGE_OFF,
    ACCESSIBILITY_STORAGE_ON
} from '@/lib/accessibility'

interface AccessibilityState {
    enabled: boolean
    initializeFromStorage: () => void
    setEnabled: (enabled: boolean) => void
    toggle: () => void
}

function applyAccessibilityAttribute(enabled: boolean) {
    if (typeof document === 'undefined' || !document.documentElement) return

    if (enabled) {
        document.documentElement.setAttribute('data-accessibility', ACCESSIBILITY_STORAGE_ON)
    } else {
        document.documentElement.removeAttribute('data-accessibility')
    }
}

function readStoredPreference() {
    if (typeof window === 'undefined') return false

    try {
        return window.localStorage.getItem(ACCESSIBILITY_STORAGE_KEY) === ACCESSIBILITY_STORAGE_ON
    } catch {
        return false
    }
}

function storePreference(enabled: boolean) {
    if (typeof window === 'undefined') return

    try {
        window.localStorage.setItem(
            ACCESSIBILITY_STORAGE_KEY,
            enabled ? ACCESSIBILITY_STORAGE_ON : ACCESSIBILITY_STORAGE_OFF
        )
    } catch {
        // Storage can be unavailable; the in-memory state and DOM still update.
    }
}

// Starts disabled on both server and client so hydration matches the server HTML;
// the stored preference is applied by initializeFromStorage after hydration.
export const useAccessibilityStore = create<AccessibilityState>((set, get) => ({
    enabled: false,
    initializeFromStorage: () => {
        const enabled = readStoredPreference()

        applyAccessibilityAttribute(enabled)
        set({ enabled })
    },
    setEnabled: (enabled) => {
        set({ enabled })
        storePreference(enabled)
        applyAccessibilityAttribute(enabled)
    },
    toggle: () => {
        const { enabled, setEnabled } = get()
        setEnabled(!enabled)
    }
}))
