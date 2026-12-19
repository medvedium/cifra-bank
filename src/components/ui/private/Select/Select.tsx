'use client'

import { Label, ListBox, ListBoxItem, Popover, Select, SelectValue, Button } from 'react-aria-components/Select'
import { Text } from 'react-aria-components'
import { PrivateChevronIcon } from '@/components/ui/private/Icons'
import styles from './Select.module.scss'

type Option = {
    label: string
    value: string
}

type Props = {
    label: string
    name: string
    value: string
    onChange: (value: string) => void
    options: Option[]
    size?: 'L' | 'S'
    isDisabled?: boolean
    className?: string
}

export default function PrivateSelect({
    label,
    name,
    value,
    onChange,
    options,
    size = 'L',
    isDisabled,
    className = ''
}: Props) {
    return (
        <Select
            className={`${styles.root} ${styles[`size${size}`]} ${className}`.trim()}
            name={name}
            value={value || null}
            isDisabled={isDisabled}
            onChange={(key) => {
                if (key != null) onChange(String(key))
            }}
        >
            <Label className={styles.label}>{label}</Label>
            <Button className={styles.trigger}>
                <SelectValue className={styles.value} />
                <PrivateChevronIcon className={styles.chevron} />
            </Button>
            <Popover className={styles.popover}>
                <ListBox className={styles.list}>
                    {options.map((option) => (
                        <ListBoxItem
                            key={option.value}
                            id={option.value}
                            textValue={option.label}
                            className={styles.item}
                        >
                            <Text slot="label">{option.label}</Text>
                        </ListBoxItem>
                    ))}
                </ListBox>
            </Popover>
        </Select>
    )
}
