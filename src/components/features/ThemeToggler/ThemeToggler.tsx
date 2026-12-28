'use client'

import { useLayoutEffect } from 'react'
import styles from './ThemeToggler.module.scss'
import { useThemeStore } from '@/lib/stores/themeStore'

export default function ThemeToggler() {
    const toggle = useThemeStore((state) => state.toggle)
    const initializeFromStorage = useThemeStore((state) => state.initializeFromStorage)

    useLayoutEffect(() => {
        initializeFromStorage()
    }, [initializeFromStorage])

    return (
        <button
            type="button"
            className={styles.modalToggle}
            onClick={toggle}
            aria-label="Переключить тему"
        />
    )
}
