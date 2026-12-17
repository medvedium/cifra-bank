'use client'

import { Tabs as RACTabs, type TabsProps as RACTabsProps } from 'react-aria-components'
import styles from './Tabs.module.scss'

export type TabsVariant = 'segment' | 'underline'

type TabsRootProps = Omit<RACTabsProps, 'className'> & {
    variant?: TabsVariant
}

export default function TabsRoot({ variant = 'underline', ...props }: TabsRootProps) {
    return <RACTabs {...props} className={styles.root} data-variant={variant} />
}
