import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Button from './Button'

describe('Private Button', () => {
    it('передаёт aria-pressed=true на нативную кнопку', () => {
        render(<Button aria-pressed={true}>Версия для слабовидящих</Button>)

        expect(screen.getByRole('button', { name: 'Версия для слабовидящих' })).toHaveAttribute(
            'aria-pressed',
            'true'
        )
    })

    it('передаёт aria-pressed=false на нативную кнопку', () => {
        render(<Button aria-pressed={false}>Версия для слабовидящих</Button>)

        expect(screen.getByRole('button', { name: 'Версия для слабовидящих' })).toHaveAttribute(
            'aria-pressed',
            'false'
        )
    })
})