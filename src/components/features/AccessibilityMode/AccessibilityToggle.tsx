'use client'

import { useLayoutEffect } from 'react'
import { useAccessibilityStore } from '@/lib/stores/accessibilityStore'
import { PrivateButton } from '@/components/ui/private'
import { VisuallyImpairedIcon } from '@/components/ui/Icons'
import Button from '@/components/ui/Button'

interface AccessibilityToggleProps {
    appearance: 'retail' | 'private'
    className?: string
    label: string
}

const AccessibilityToggle = (props: AccessibilityToggleProps) => {
    const { appearance, className, label } = props
    const enabled = useAccessibilityStore((state) => state.enabled)
    const toggle = useAccessibilityStore((state) => state.toggle)
    const initializeFromStorage = useAccessibilityStore((state) => state.initializeFromStorage)

    // Before paint: syncs aria-pressed with the stored preference and restores the
    // <html> attribute that React drops on the dev Strict Mode remount.
    useLayoutEffect(() => {
        initializeFromStorage()
    }, [initializeFromStorage])

    if (appearance === 'private') {
        return (
            <PrivateButton
                type="button"
                variant="outlineOnDark"
                size="L"
                className={className}
                aria-pressed={enabled}
                onClick={toggle}
            >
                <VisuallyImpairedIcon />
                {label}
            </PrivateButton>
        )
    }

    return (
        <Button
            variant="contained"
            color="dark"
            type="button"
            className={className}
            aria-pressed={enabled}
            onClick={toggle}
        >
            <VisuallyImpairedIcon />
            {label}
        </Button>
    )
}

export default AccessibilityToggle
