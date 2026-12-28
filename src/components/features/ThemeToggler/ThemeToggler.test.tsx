import { fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { beforeEach, describe, expect, it } from 'vitest'
import { THEME_STORAGE_KEY } from '@/lib/theme'
import { useThemeStore } from '@/lib/stores/themeStore'
import ThemeToggler from './ThemeToggler'

const LABEL = 'Переключить тему'

beforeEach(() => {
    localStorage.removeItem(THEME_STORAGE_KEY)
    document.documentElement.removeAttribute('data-theme')
    useThemeStore.setState({ theme: 'light' })
})

describe('ThemeToggler', () => {
    it('есть в серверном HTML до гидрации', () => {
        const html = renderToString(<ThemeToggler />)

        expect(html).toContain(LABEL)
        expect(html).toContain('type="button"')
    })

    it('переключает тему по клику и пишет хранилище', () => {
        render(<ThemeToggler />)

        fireEvent.click(screen.getByRole('button', { name: LABEL }))

        expect(useThemeStore.getState().theme).toBe('dark')
        expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
        expect(document.documentElement).toHaveAttribute('data-theme', 'dark')

        fireEvent.click(screen.getByRole('button', { name: LABEL }))

        expect(useThemeStore.getState().theme).toBe('light')
        expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
        expect(document.documentElement).toHaveAttribute('data-theme', 'light')
    })

    it('восстанавливает сохранённую тёмную тему', () => {
        localStorage.setItem(THEME_STORAGE_KEY, 'dark')

        render(<ThemeToggler />)

        expect(useThemeStore.getState().theme).toBe('dark')
        expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
        expect(screen.getByRole('button', { name: LABEL })).toBeInTheDocument()
    })

    it('после сохранённой тёмной темы первый клик возвращает светлую', () => {
        localStorage.setItem(THEME_STORAGE_KEY, 'dark')
        document.documentElement.dataset.theme = 'dark'

        render(<ThemeToggler />)
        fireEvent.click(screen.getByRole('button', { name: LABEL }))

        expect(useThemeStore.getState().theme).toBe('light')
        expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
        expect(document.documentElement).toHaveAttribute('data-theme', 'light')
    })
})
