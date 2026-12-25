export const ACCESSIBILITY_STORAGE_KEY = 'accessibility-mode'
export const ACCESSIBILITY_STORAGE_ON = 'on'
export const ACCESSIBILITY_STORAGE_OFF = 'off'

export function getAccessibilityInitScript() {
    return `(function(){try{var value=localStorage.getItem('${ACCESSIBILITY_STORAGE_KEY}');if(value==='${ACCESSIBILITY_STORAGE_ON}'){document.documentElement.setAttribute('data-accessibility','${ACCESSIBILITY_STORAGE_ON}')}else{document.documentElement.removeAttribute('data-accessibility')}}catch(e){}})()`
}