import { Tab, TabList, TabPanel, TabPanels, Tabs } from '@/components/ui/Tabs'
import type { ExchangeRatesContent, RatesConfig } from '@/lib/content/types'
import ExchangeRatesInner from '@/components/features/ExchangeRates/ExchangeRatesInner'

type Props = {
    data: RatesConfig
    content: ExchangeRatesContent
}

export default function ExchangeRatesView({ data, content }: Props) {
    return (
        <div>
            <p>{content.subtitle}</p>
            <p>
                Снимок: {data.meta.city}, офисов {data.offices.length}, дефолт {data.defaultOfficeCode}
            </p>
            <Tabs defaultSelectedKey={'office'} variant={'underline'}>
                <TabList aria-label={'Способ обмена'}>
                    {content.tabs.map((tab) => (
                        <Tab id={tab.id} key={tab.id}>
                            {tab.value}
                        </Tab>
                    ))}
                </TabList>

                <TabPanels>
                    {content.tabs.map((tab) => (
                        <TabPanel id={tab.id} key={tab.id}>
                            <ExchangeRatesInner
                                data={data}
                                content={content}
                                tabId={tab.id}
                            />
                        </TabPanel>
                    ))}
                </TabPanels>
            </Tabs>
        </div>
    )
}
