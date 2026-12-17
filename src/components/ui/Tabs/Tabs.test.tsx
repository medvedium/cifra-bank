import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Tab, TabList, TabPanel, TabPanels, Tabs } from './index'
import styles from './Tabs.module.scss'

const renderTabs = (
    variant: 'segment' | 'underline' = 'underline',
    orientation: 'horizontal' | 'vertical' = 'horizontal',
    shouldForceMount = false
) =>
    render(
        <Tabs defaultSelectedKey="office" variant={variant} orientation={orientation}>
            <TabList aria-label="Exchange method">
                <Tab id="office">Office</Tab>
                <Tab id="online">Online</Tab>
                <Tab id="cash">Cash</Tab>
            </TabList>
            <TabPanels>
                <TabPanel id="office" shouldForceMount={shouldForceMount}>
                    <p>Office rates</p>
                </TabPanel>
                <TabPanel id="online" shouldForceMount={shouldForceMount}>
                    <p>Online rates</p>
                </TabPanel>
                <TabPanel id="cash" shouldForceMount={shouldForceMount}>
                    <p>Cash rates</p>
                </TabPanel>
            </TabPanels>
        </Tabs>
    )

describe('Tabs', () => {
    it('selects the default tab and connects it to its panel', () => {
        renderTabs()

        const officeTab = screen.getByRole('tab', { name: 'Office' })
        const onlineTab = screen.getByRole('tab', { name: 'Online' })
        const officePanelId = officeTab.getAttribute('aria-controls')
        const officePanel = document.getElementById(officePanelId ?? '')

        expect(officeTab).toHaveAttribute('aria-selected', 'true')
        expect(onlineTab).toHaveAttribute('aria-selected', 'false')
        expect(officePanelId).toBeTruthy()
        expect(officePanel).toHaveAttribute('role', 'tabpanel')
        expect(officePanel).toHaveAttribute('aria-labelledby', officeTab.id)
        expect(screen.getByText('Office rates')).toBeInTheDocument()
        expect(screen.queryByText('Online rates')).not.toBeInTheDocument()
        expect(officePanel?.parentElement).toHaveClass(styles.panels)
    })

    it('switches the selected tab when clicked and keeps panels mounted', () => {
        renderTabs()

        const officeTab = screen.getByRole('tab', { name: 'Office' })
        const onlineTab = screen.getByRole('tab', { name: 'Online' })

        fireEvent.click(onlineTab)

        expect(officeTab).toHaveAttribute('aria-selected', 'false')
        expect(onlineTab).toHaveAttribute('aria-selected', 'true')
        expect(screen.queryByText('Office rates')).not.toBeInTheDocument()
        expect(screen.getByText('Online rates')).toBeInTheDocument()
        expect(document.getElementById(onlineTab.getAttribute('aria-controls') ?? '')).toHaveAttribute(
            'aria-labelledby',
            onlineTab.id
        )
        expect(screen.queryByText('Cash rates')).not.toBeInTheDocument()
    })

    it('can keep inactive panels mounted when requested', () => {
        renderTabs('underline', 'horizontal', true)

        const inactivePanel = screen.getByText('Online rates').closest('[data-inert]')

        expect(inactivePanel).toBeInTheDocument()
        expect(inactivePanel).toHaveAttribute('inert')
        expect(inactivePanel).toHaveClass(styles.panel)
    })

    it('supports arrow, Home, and End keyboard navigation', () => {
        renderTabs()

        const officeTab = screen.getByRole('tab', { name: 'Office' })
        const onlineTab = screen.getByRole('tab', { name: 'Online' })
        const cashTab = screen.getByRole('tab', { name: 'Cash' })

        officeTab.focus()
        fireEvent.keyDown(officeTab, { key: 'ArrowRight' })
        expect(onlineTab).toHaveFocus()
        expect(onlineTab).toHaveAttribute('aria-selected', 'true')

        fireEvent.keyDown(onlineTab, { key: 'End' })
        expect(cashTab).toHaveFocus()
        expect(cashTab).toHaveAttribute('aria-selected', 'true')

        fireEvent.keyDown(cashTab, { key: 'Home' })
        expect(officeTab).toHaveFocus()
        expect(officeTab).toHaveAttribute('aria-selected', 'true')
    })

    it('supports vertical layout and ArrowUp/ArrowDown navigation', () => {
        renderTabs('underline', 'vertical')

        const officeTab = screen.getByRole('tab', { name: 'Office' })
        const onlineTab = screen.getByRole('tab', { name: 'Online' })
        const tablist = screen.getByRole('tablist', { name: 'Exchange method' })
        const root = tablist.parentElement

        expect(root).toHaveAttribute('data-orientation', 'vertical')
        expect(root).toHaveClass(styles.root)
        expect(tablist).toHaveAttribute('data-orientation', 'vertical')
        expect(tablist).toHaveClass(styles.list)

        officeTab.focus()
        fireEvent.keyDown(officeTab, { key: 'ArrowDown' })

        expect(onlineTab).toHaveFocus()
        expect(onlineTab).toHaveAttribute('aria-selected', 'true')

        fireEvent.keyDown(onlineTab, { key: 'ArrowUp' })

        expect(officeTab).toHaveFocus()
        expect(officeTab).toHaveAttribute('aria-selected', 'true')
    })

    it.each(['segment', 'underline'] as const)('applies the %s styling variant', (variant) => {
        renderTabs(variant)

        const tablist = screen.getByRole('tablist', { name: 'Exchange method' })
        const root = tablist.parentElement

        expect(root).toHaveAttribute('data-variant', variant)
        expect(root).toHaveClass(styles.root)
        expect(tablist).toHaveClass(styles.list)
        expect(screen.getByRole('tab', { name: 'Office' })).toHaveClass(styles.tab)
    })
})