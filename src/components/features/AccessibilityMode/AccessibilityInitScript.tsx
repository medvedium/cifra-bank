import { getAccessibilityInitScript } from '@/lib/accessibility'

export default function AccessibilityInitScript() {
    return <script dangerouslySetInnerHTML={{ __html: getAccessibilityInitScript() }} />
}
