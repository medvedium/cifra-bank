'use client'

import { type ReactNode, useState } from 'react'
import styles from './Accordion.module.scss'
import AccordionItem from '@/components/ui/Accordion/AccordionItem'

interface AccordionItemData {
    id: string
    title: string
    content: ReactNode
}

interface AccordionProps {
    items: AccordionItemData[]
    defaultOpenId?: string
    appearance?: 'retail' | 'private'
}

export default function Accordion({ items, defaultOpenId, appearance = 'retail' }: AccordionProps) {
    const [openId, setOpenId] = useState<string | null>(defaultOpenId ?? null)

    return (
        <div className={styles.accordion} data-appearance={appearance}>
            {items.map((item) => (
                <AccordionItem
                    title={item.title}
                    key={item.id}
                    open={openId === item.id}
                    appearance={appearance}
                    onOpenChange={(isOpen) => setOpenId(isOpen ? item.id : null)}
                >
                    {item.content}
                </AccordionItem>
            ))}
        </div>
    )
}
