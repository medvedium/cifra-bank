import styles from './Document.module.scss'
import { DocumentIcon } from '@/components/ui/Icons'
import type {DocumentType} from '@/lib/content/types/shared'

export default function Document({ title, href, extension, size, text, description }: DocumentType) {
    return (
        <a
            href={href}
            className={styles.document}
            download={true}
        >
            <DocumentIcon className={styles.icon} />
            <div className={styles.content}>
                <span className={styles.title}>{title}</span>
                {description && <span className={styles.description}>{description}</span>}
                <span className={styles.meta}>
                    {extension}, {size} ({text})
                </span>
            </div>
        </a>
    )
}
