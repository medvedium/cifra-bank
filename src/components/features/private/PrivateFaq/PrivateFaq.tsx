import AccordionTabs, { type AccordionTabsItem } from '@/components/features/AccordionTabs'
import type { PrivateFaqSection } from '@/lib/content/types/private'
import styles from './PrivateFaq.module.scss'

interface Props {
    content: PrivateFaqSection
}

export default function PrivateFaq({ content }: Props) {
    const allItems = content.items.filter((tab) => tab.id !== 'all').flatMap((tab) => tab.items)
    const items: AccordionTabsItem[] = content.items.map((tab) => ({
        id: tab.id,
        title: tab.title,
        defaultOpenId: tab.defaultOpenId,
        items: (tab.id === 'all' ? allItems : tab.items).map((item) => ({
            id: item.id,
            title: item.title,
            content: item.answer ? <p>{item.answer}</p> : null
        }))
    }))

    return (
        <section className={`section ${styles.section}`} id={content.id}>
            <div className={`container ${styles.container}`}>
                <h2 className={styles.title}>{content.title}</h2>
                <AccordionTabs items={items} ariaLabel={content.ariaLabel} appearance="private" />
            </div>
        </section>
    )
}