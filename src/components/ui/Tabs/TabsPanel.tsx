'use client'

import { TabPanel as RACTabPanel, type TabPanelProps as RACTabPanelProps } from 'react-aria-components'
import styles from './Tabs.module.scss'

type TabsPanelProps = RACTabPanelProps

export default function TabsPanel({ className, ...props }: TabsPanelProps) {
    const panelClassName = typeof className === 'function' ? className : () => className

    return (
        <RACTabPanel
            {...props}
            className={(renderProps) => [styles.panel, panelClassName(renderProps)].filter(Boolean).join(' ')}
        />
    )
}