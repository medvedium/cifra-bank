'use client'

import { useRef, useState } from 'react'
import styles from './PrivateDepositsView.module.scss'
import type {
    PrivateDepositProductContent,
    PrivateDepositsConfig,
    PrivateDepositsViewSection
} from '@/lib/content/types'
import PrivateDepositsCard from '@/components/features/PrivateDeposits/PrivateDepositsCard/PrivateDepositsCard'
import PrivateDepositsDetailsModal from '@/components/features/PrivateDeposits/PrivateDepositsDetailsModal/PrivateDepositsDetailsModal'
import { usePrivateDepositCalculator } from '@/components/features/PrivateDeposits/usePrivateDepositCalculator'
import Select from '@/components/ui/Select'
import RangeField from '@/components/features/RangeField'
import ChipRadio from '@/components/ui/ChipRadio'
import Button from '@/components/ui/Button'
import Tooltip from '@/components/ui/Tooltip'
import { ArrowRightLongIcon, CalculatorFooterIcon, HelpCircleIcon } from '@/components/ui/Icons'

export interface PrivateDepositsViewProps {
    tariffs: PrivateDepositsConfig
    products: PrivateDepositProductContent[]
    calc: PrivateDepositsViewSection
    dateStart: string
    title: string
    subtitle: string
    subtitleMobile?: string
}

function productKey(currency: string, id: string) {
    return `${currency}:${id}`
}

export default function PrivateDepositsView({
    tariffs,
    products,
    calc,
    dateStart,
    title,
    subtitle,
    subtitleMobile
}: PrivateDepositsViewProps) {
    const calculatorRef = useRef<HTMLDivElement>(null)
    const [selectedKey, setSelectedKey] = useState(() => {
        const first = products[0]
        return first ? productKey(first.currency, first.id) : ''
    })
    const [detailsKey, setDetailsKey] = useState<string | null>(null)

    const layout = products.length >= 5 ? 'slider' : 'stack'
    const calcState = usePrivateDepositCalculator(tariffs, selectedKey, dateStart)
    const selectedProduct = products.find(
        (item) => productKey(item.currency, item.id) === selectedKey
    )
    const detailsProduct = products.find(
        (item) => productKey(item.currency, item.id) === detailsKey
    )
    const yieldTooltip = selectedProduct?.details.tooltip

    const tariffOptions = products.map((item) => ({
        value: productKey(item.currency, item.id),
        label: item.details.title
    }))

    function selectProduct(key: string) {
        setSelectedKey(key)
    }

    function calculateProduct(key: string) {
        setSelectedKey(key)
        calculatorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }

    function openDetails(key: string) {
        setDetailsKey(key)
    }

    function closeDetails() {
        setDetailsKey(null)
    }

    function calculateFromDetails() {
        if (!detailsKey) return
        const key = detailsKey
        closeDetails()
        requestAnimationFrame(() => calculateProduct(key))
    }

    return (
        <>
            <header className={styles.header}>
                <h2 className={styles.title}>{title}</h2>
                <p className={`${styles.subtitle} ${styles.subtitleDesktop}`}>{subtitle}</p>
                {subtitleMobile ? (
                    <p className={`${styles.subtitle} ${styles.subtitleMobile}`}>{subtitleMobile}</p>
                ) : null}
            </header>

            <div className={`${styles.layout} ${styles[layout]}`}>
                <ul className={styles.cards}>
                    {products.map((item) => {
                        const key = productKey(item.currency, item.id)
                        return (
                            <li
                                key={key}
                                className={styles.cardItem}
                            >
                                <PrivateDepositsCard
                                    card={item.card}
                                    layout={layout}
                                    selected={key === selectedKey}
                                    tooltip={item.details.tooltip}
                                    onSelect={() => selectProduct(key)}
                                    onCalculate={() => calculateProduct(key)}
                                    onOpenDetails={() => openDetails(key)}
                                    calculateLabel={calc.calculateLabel}
                                    detailsLabel={calc.detailsLabel}
                                />
                            </li>
                        )
                    })}
                </ul>

                <div
                    ref={calculatorRef}
                    id="private-deposits-calculator"
                    className={styles.calculator}
                >
                    <div className={styles.tariffSelect}>
                        <Select
                            label="Вклад"
                            name="private-tariff"
                            value={selectedKey}
                            onChange={selectProduct}
                            options={tariffOptions}
                            isSearchable={false}
                            variant="plain"
                        />
                    </div>

                    {calcState ? (
                        <div className={styles.calculatorGrid}>
                            <div className={styles.controlsCol}>
                                <div className={styles.controlsHead}>
                                    <div className={styles.period}>
                                        <div className={styles.legend}>Срок</div>
                                        <ChipRadio
                                            options={calcState.periodOptions}
                                            value={String(calcState.period)}
                                            onChange={calcState.onPeriodChange}
                                            ariaLabel="Срок"
                                            variant="pill"
                                            isWrap
                                        />
                                    </div>
                                    {selectedProduct ? (
                                        <p className={styles.productTitle}>
                                            {selectedProduct.details.title}
                                        </p>
                                    ) : null}
                                </div>

                                <RangeField
                                    className={styles.amountField}
                                    label="Сумма"
                                    name="private-sum"
                                    value={calcState.amount}
                                    onChange={calcState.onAmountChange}
                                    currency={calcState.currency}
                                    min={calcState.amountMin}
                                    max={calcState.amountMax}
                                    step={calcState.amountStep}
                                    minLabel={calcState.amountMinLabel}
                                    maxLabel={calcState.amountMaxLabel}
                                    variant="plain"
                                />

                                <div className={styles.metaWide}>
                                    <p className={styles.disclaimer}>{calc.disclaimer}</p>
                                    <div className={styles.footer}>
                                        <CalculatorFooterIcon className={styles.footerIcon} />
                                        <p className={styles.footerText}>{calc.footerText}</p>
                                    </div>
                                </div>
                            </div>

                            <div className={styles.resultsCol}>
                                <div className={styles.summary}>
                                    <div className={styles.summaryRow}>
                                        <div className={styles.summaryItem}>
                                            <span className={styles.summaryValue}>
                                                {calcState.yieldLabel}
                                            </span>
                                            <span className={styles.summaryLabel}>
                                                доходность
                                                {yieldTooltip ? (
                                                    <Tooltip
                                                        content={yieldTooltip}
                                                        trigger="click"
                                                        placement="top"
                                                        ariaLabel="Подробнее о доходности"
                                                    >
                                                        <button
                                                            type="button"
                                                            className={styles.helpButton}
                                                            aria-label="Подробнее о доходности"
                                                        >
                                                            <HelpCircleIcon />
                                                        </button>
                                                    </Tooltip>
                                                ) : (
                                                    <span
                                                        className={styles.footnote}
                                                        aria-hidden
                                                    >
                                                        {' '}
                                                        *
                                                    </span>
                                                )}
                                            </span>
                                        </div>
                                        <div className={styles.summaryItem}>
                                            <span className={styles.summaryValue}>
                                                {calcState.incomeLabel}
                                            </span>
                                            <span className={styles.summaryLabel}>ваш доход</span>
                                        </div>
                                    </div>
                                    <div className={`${styles.summaryItem} ${styles.summaryTotal}`}>
                                        <span className={styles.summaryTotalValue}>
                                            {calcState.totalLabel}
                                        </span>
                                        <span className={styles.summaryLabel}>
                                            сумма в конце срока
                                        </span>
                                    </div>
                                </div>

                                <div className={styles.actions}>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        color="dark"
                                        className={`${styles.actionButton} ${styles.detailsButton}`}
                                        onClick={() => {
                                            if (selectedKey) openDetails(selectedKey)
                                        }}
                                    >
                                        {calc.detailsLabel}
                                    </Button>
                                    <Button
                                        href={calc.buttonHref}
                                        variant="outline"
                                        color="primary"
                                        className={styles.actionButton}
                                    >
                                        {calc.buttonLabel}
                                        <ArrowRightLongIcon />
                                    </Button>
                                </div>

                                <div className={styles.metaNarrow}>
                                    <div className={styles.footer}>
                                        <CalculatorFooterIcon className={styles.footerIcon} />
                                        <p className={styles.footerText}>{calc.footerText}</p>
                                    </div>
                                    <p className={styles.disclaimer}>{calc.disclaimer}</p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <p>Тариф не найден в private-depo</p>
                    )}
                </div>
            </div>

            {detailsProduct ? (
                <PrivateDepositsDetailsModal
                    details={detailsProduct.details}
                    onClose={closeDetails}
                    onCalculate={calculateFromDetails}
                />
            ) : null}
        </>
    )
}
