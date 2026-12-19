import styles from './DocumentsList.module.scss'
import Document from '@/components/ui/Document'
import type {DocumentType} from '@/lib/content/types/shared'

interface DocumentsListProps {
    documents: DocumentType[]
    className?: string
}

export default function DocumentsList({ documents, className }: DocumentsListProps) {
    return (
        <div className={`${styles.list} ${className ? className : ''}`}>
            {documents.map((doc, index) => (
                <Document
                    title={doc.title}
                    href={doc.href}
                    extension={doc.extension}
                    size={doc.size}
                    text={doc.text}
                    key={doc.id ? doc.id : `${doc.title}-${doc.href}-${index}`}
                    description={doc.description}
                />
            ))}
        </div>
    )
}
