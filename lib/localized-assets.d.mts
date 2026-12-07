export function gameLanguage(locale: string): 'pt-BR' | 'en'
export function manualAsset(locale: string): { language: 'pt-BR' | 'en'; filename: string; url: string }
export function localizedGameUrl(input: string, locale: string): string
