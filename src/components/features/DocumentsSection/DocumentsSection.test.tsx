import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { DocumentType } from '@/lib/content/types/shared'
import DocumentsSection from './DocumentsSection'

const activeDocuments: DocumentType[] = [
    {
        id: 'terms',
        title: 'Условия обслуживания',
        href: '/documents/terms.pdf',
        extension: 'PDF',
        size: '634 KB',
        text: 'Раскрыто: 20.01.25, 19:52'
    }
]

describe('DocumentsSection', () => {
    it('renders the section id, content title, and active documents', () => {
        const { container } = render(
            <DocumentsSection id="private-documents" title="Документы" documents={activeDocuments} />
        )

        expect(container.querySelector('#private-documents')).toBeInTheDocument()
        expect(screen.getByRole('heading', { name: 'Документы' })).toBeInTheDocument()
        expect(screen.getByRole('link', { name: /Условия обслуживания/ })).toHaveAttribute(
            'href',
            '/documents/terms.pdf'
        )
    })

    it('shows archive documents after expanding the archive accordion', () => {
        const archiveDocument: DocumentType = {
            id: 'archive-terms',
            title: 'Архивный документ',
            href: '/documents/archive-terms.pdf',
            extension: 'PDF',
            size: '120 KB',
            text: 'Обновлено: 01.02.24'
        }

        render(<DocumentsSection documents={activeDocuments} archive={[archiveDocument]} />)

        const archiveButton = screen.getByRole('button', { name: 'Архив' })
        expect(archiveButton).toHaveAttribute('aria-expanded', 'false')
        fireEvent.click(archiveButton)

        expect(archiveButton).toHaveAttribute('aria-expanded', 'true')
        expect(screen.getByRole('link', { name: /Архивный документ/ })).toHaveAttribute(
            'href',
            '/documents/archive-terms.pdf'
        )
    })

    it.each([
        { label: 'empty archive', archive: [] as DocumentType[] },
        { label: 'missing archive', archive: undefined }
    ])('does not render an archive accordion for a $label', ({ archive }) => {
        render(<DocumentsSection documents={activeDocuments} archive={archive} />)

        expect(screen.queryByRole('button', { name: 'Архив' })).not.toBeInTheDocument()
    })
})