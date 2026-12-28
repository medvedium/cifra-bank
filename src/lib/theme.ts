export const THEME_STORAGE_KEY = 'theme'
export type ThemeName = 'light' | 'dark'
export function isThemeName(value: string | null): value is ThemeName {
    return value === 'light' || value === 'dark'
}
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(t==='dark'||t==='light'){document.documentElement.dataset.theme=t}}catch(e){}})()`
