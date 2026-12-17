'use client'

import { TabPanels as RACTabPanels, type TabPanelsProps as RACTabPanelsProps } from 'react-aria-components'
import styles from './Tabs.module.scss'

type TabsPanelsProps = Omit<RACTabPanelsProps<unknown>, 'className'> & {
    className?: string
}

export default function TabsPanels({ className, ...props }: TabsPanelsProps) {
    return <RACTabPanels {...props} className={[styles.panels, className].filter(Boolean).join(' ')} />
}