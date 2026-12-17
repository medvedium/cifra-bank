'use client'

import { Tab, TabList, TabPanel, TabPanels, Tabs } from '@/components/ui/Tabs'
import CardList from '@/components/features/CardList'
import ServicePackagesTabBlocks from '@/components/features/ServicePackages/ServicePackagesTabBlocks/ServicePackagesTabBlocks'
import type { ServicePackagesCard, TabItem, TabBlock } from '@/lib/content/types'

interface ServicePackagesTabsSectionProps {
    tabs: TabItem[]
    cards: ServicePackagesCard[]
    tabContent: Record<string, { blocks: TabBlock[] }>
    defaultId?: string
}

export default function ServicePackagesTabsSection({
    tabs,
    cards,
    tabContent,
    defaultId = 'digital'
}: ServicePackagesTabsSectionProps) {
    return (
        <Tabs defaultSelectedKey={defaultId} variant={'segment'}>
            <TabList aria-label={'Тип карты'}>
                {tabs.map((tab) => (
                    <Tab id={tab.id} key={tab.id}>
                        {tab.label}
                    </Tab>
                ))}
            </TabList>

            <TabPanels>
                {tabs.map((tab) => (
                    <TabPanel id={tab.id} key={tab.id}>
                        <CardList cards={cards.filter((card) => card.type === tab.id)} />
                        {tabContent[tab.id]?.blocks && <ServicePackagesTabBlocks blocks={tabContent[tab.id].blocks} />}
                    </TabPanel>
                ))}
            </TabPanels>
        </Tabs>
    )
}
