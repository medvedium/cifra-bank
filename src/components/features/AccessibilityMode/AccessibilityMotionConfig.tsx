'use client'

import type { ReactNode } from 'react'
import { MotionConfig } from 'motion/react'
import { useAccessibilityStore } from '@/lib/stores/accessibilityStore'

export default function AccessibilityMotionConfig({ children }: { children: ReactNode }) {
    const enabled = useAccessibilityStore((state) => state.enabled)

    return <MotionConfig reducedMotion={enabled ? 'always' : 'user'}>{children}</MotionConfig>
}
