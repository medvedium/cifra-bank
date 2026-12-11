'use client'

import { useState } from 'react'
import type { DepoProduct, PrivateDepositsConfig } from '@/lib/content/types'
import type { AmountCurrency } from '@/lib/helpers/amountFormat'
import { formatAmount } from '@/lib/helpers/amountFormat'
import { formatPeriod } from '@/lib/helpers/formatPeriod'
import {
    buildRateSchedule,
    calcDeposit,
    calcEffectiveRate,
    formatRate,
    parseDateOnly,
    resolveRate
} from '@/lib/helpers/depositCalc'
import {
    defaultCapitalizationEnabled,
    formatMoney,
    resolveCapitalizationMode,
    type PeriodOption
} from '@/components/features/DepositCalculator/depositCalculatorModel'

function buildPeriodOptions(product: DepoProduct): PeriodOption[] {
    if (product.rateMap?.length) {
        return product.rateMap.map((item) => {
            const days = Number(item.period)
            return { value: String(days), label: formatPeriod(days, 'day') }
        })
    }

    if (Array.isArray(product.rate)) {
        return product.rate.map((item) => {
            const days = Number(item.day)
            return { value: String(days), label: formatPeriod(days, 'day') }
        })
    }

    return [
        {
            value: String(product.periodInDays),
            label: formatPeriod(product.periodInDays, 'day')
        }
    ]
}

function resolvePrivatePeriod(product: DepoProduct): number {
    const options = buildPeriodOptions(product)
    const preferred = String(product.periodInDays)
    if (options.some((option) => option.value === preferred)) {
        return product.periodInDays
    }
    return Number(options[0]?.value ?? product.periodInDays)
}

export function usePrivateDepositCalculator(
    tariffs: PrivateDepositsConfig,
    selectedKey: string,
    dateStartIso: string
) {
    const [currency, id] = selectedKey.split(':')
    const product =
        currency && id ? tariffs[currency]?.[id] : undefined

    const [amount, setAmount] = useState(() => product?.summa ?? 0)
    const [period, setPeriod] = useState(() => (product ? resolvePrivatePeriod(product) : 0))
    const [isCapitalization, setIsCapitalization] = useState(() =>
        product ? defaultCapitalizationEnabled(product) : false
    )
    const [syncedKey, setSyncedKey] = useState(selectedKey)

    // Сброс полей при смене продукта (без effect — react-hooks/set-state-in-effect)
    if (selectedKey !== syncedKey) {
        setSyncedKey(selectedKey)
        if (product) {
            setAmount(product.summa)
            setPeriod(resolvePrivatePeriod(product))
            setIsCapitalization(defaultCapitalizationEnabled(product))
        }
    }

    if (!product || !currency || !id) {
        return null
    }

    const amountCurrency = currency as AmountCurrency
    const periodOptions = buildPeriodOptions(product)
    const rate = resolveRate(product, period)
    const rateSchedule = buildRateSchedule(product, period)
    const capitalizationMode = resolveCapitalizationMode(product, isCapitalization)
    const dateStart = parseDateOnly(dateStartIso)

    const result = calcDeposit({
        amount,
        periodDays: period,
        rate,
        rateSchedule,
        capitalization: isCapitalization,
        capitalizationMode,
        capPeriod: product.capPeriod,
        dateStart
    })

    const effectiveRate = calcEffectiveRate({
        amount,
        periodDays: period,
        rate,
        income: result.income,
        capitalization: isCapitalization
    })

    return {
        product,
        currency: amountCurrency,
        id,
        amount,
        onAmountChange: setAmount,
        amountMin: product.min,
        amountMax: product.max,
        amountStep: product.step,
        amountMinLabel: formatAmount(product.min, amountCurrency),
        amountMaxLabel: formatAmount(product.max, amountCurrency),
        period,
        periodOptions,
        hasMultiplePeriods: periodOptions.length > 1,
        periodLabel: formatPeriod(period, 'day'),
        onPeriodChange: (next: string) => setPeriod(Number(next)),
        isCapitalization,
        onCapitalizationChange: setIsCapitalization,
        rateLabel: formatRate(rate),
        yieldLabel: formatRate(effectiveRate),
        incomeLabel: formatMoney(result.income, amountCurrency),
        totalLabel: formatMoney(result.total, amountCurrency)
    }
}
