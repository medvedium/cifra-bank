'use client'

import { TabList as RACTabList, type TabListProps as RACTabListProps } from 'react-aria-components'
import styles from './Tabs.module.scss'

type TabsListProps = Omit<RACTabListProps<unknown>, 'className'>

export default function TabsList(props: TabsListProps) {
    return <RACTabList {...props} className={styles.list} />
}
