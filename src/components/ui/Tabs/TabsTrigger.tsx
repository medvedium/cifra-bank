'use client'

import { Tab as RACTab, type TabProps as RACTabProps } from 'react-aria-components'
import styles from './Tabs.module.scss'

type TabsTriggerProps = Omit<RACTabProps, 'className'>

export default function TabsTrigger(props: TabsTriggerProps) {
    return <RACTab {...props} className={styles.tab} />
}
