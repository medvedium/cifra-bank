import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import DocumentsList from './DocumentsList'

describe('DocumentsList', () => {
    it('renders documents with links and metadata, including legacy records without ids', () => {
        render(
            <DocumentsList
                documents={[
                    {
                        id: 'terms',
                        title: 'Условия обслуживания',
                        href: '/documents/terms.pdf',
                        extension: 'PDF',
                        size: '634 KB',
                        text: 'Раскрыто: 20.01.25, 19:52',
                        description: 'Действующая редакция'
                    },
                    {
                        title: 'Тарифы',
                        href: '/documents/tariffs.pdf',
                        extension: 'PDF',
                        size: '100 KB',
                        text: 'Обновлено: 01.02.25'
                    }
                ]}
            />
        )

        expect(screen.getAllByRole('link')).toHaveLength(2)
        expect(screen.getByRole('link', { name: /Условия обслуживания/ })).toHaveAttribute(
            'href',
            '/documents/terms.pdf'
        )
        expect(screen.getByRole('link', { name: /Тарифы/ })).toHaveAttribute('href', '/documents/tariffs.pdf')
        expect(screen.getByText('PDF, 634 KB (Раскрыто: 20.01.25, 19:52)')).toBeInTheDocument()
        expect(screen.getByText('PDF, 100 KB (Обновлено: 01.02.25)')).toBeInTheDocument()
        expect(screen.getByText('Действующая редакция')).toBeInTheDocument()
    })
})