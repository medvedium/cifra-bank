import { getPrivateDepo } from '@/lib/content/loader'
import PrivateDepositsView from '@/components/features/private/PrivateDeposits/PrivateDepositsView'
import type { PrivateDepositsSection } from '@/lib/content/types'
import { todayDateOnlyMoscow } from '@/lib/helpers/depositCalc'

export interface PrivateDepositsProps {
    content: PrivateDepositsSection
}

export default async function PrivateDeposits({ content }: PrivateDepositsProps) {
    const tariffs = await getPrivateDepo()
    const dateStart = todayDateOnlyMoscow()
    return (
        <PrivateDepositsView
            tariffs={tariffs}
            products={content.products}
            calc={content.calc}
            dateStart={dateStart}
            title={content.title}
            subtitle={content.subtitle}
            subtitleMobile={content.subtitleMobile}
        />
    )
}
