import styles from './DocumentsSection.module.scss'
import DocumentsList from '@/components/features/DocumentsList'
import type { DocumentType } from '@/lib/content/types/shared'
import AccordionItem from '@/components/ui/Accordion'

type AccordionAppearance = 'retail' | 'private'

interface DocumentsListProps {
    documents: DocumentType[]
    archive?: DocumentType[]
    appearance?: AccordionAppearance
    id?: string
    title?: string
}

export default function DocumentsSection({ documents, archive, appearance, id, title }: DocumentsListProps) {
    return (
        <section
            className="section"
            id={id}
        >
            <div className={`container ${styles.container}`}>
                <h3 className={styles.title}>{title ? title : 'Перечень действующих документов'}</h3>
                <DocumentsList
                    className={styles.list}
                    documents={documents}
                />

                {archive && archive.length > 0 ? (
                    <AccordionItem
                        title="Архив"
                        appearance={appearance}
                    >
                        <DocumentsList documents={archive} />
                    </AccordionItem>
                ) : null}
            </div>
        </section>
    )
}
