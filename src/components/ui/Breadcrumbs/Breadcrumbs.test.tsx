import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Breadcrumbs from './Breadcrumbs'
import styles from './Breadcrumbs.module.scss'

const items = [
    { label: 'Главная', href: '/private-banking' },
    { label: 'Партнеры', href: '/private-banking#partners' },
    { label: 'Недвижимость' }
]

describe('Breadcrumbs', () => {
    it('показывает полный список вместо мобильной ссылки назад', () => {
        render(<Breadcrumbs items={items} showAll />)

        expect(screen.queryByLabelText('Назад')).not.toBeInTheDocument()
        expect(screen.getByRole('list')).toHaveClass(styles.allList)
        expect(screen.getByRole('link', { name: 'Партнеры' })).toHaveAttribute('href', '/private-banking#partners')
        expect(screen.getByText('Недвижимость')).toHaveAttribute('aria-current', 'page')
    })
})