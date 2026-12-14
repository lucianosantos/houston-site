// Site routes use en-us / pt-br; game assets use en / pt-BR.
export function gameLanguage(locale) {
  return /^pt(?:-|$)/i.test(String(locale || '').replaceAll('_', '-')) ? 'pt-BR' : 'en'
}

export const manualFilenames = ['manual.en.pdf', 'manual.pt-BR.pdf']

export function manualAsset(locale) {
  const language = gameLanguage(locale)
  const filename = `manual.${language}.pdf`
  return { language, filename, url: `/manual/${filename}` }
}

export function localizedGameUrl(input, locale) {
  if (!input) return ''
  const relative = input.startsWith('/')
  const url = new URL(input, 'https://houston.invalid')
  url.searchParams.set('lang', gameLanguage(locale))
  return relative ? url.pathname + url.search + url.hash : url.href
}
