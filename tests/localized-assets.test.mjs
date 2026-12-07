import test from 'node:test'
import assert from 'node:assert/strict'
import { gameLanguage, manualAsset, localizedGameUrl } from '../lib/localized-assets.mjs'

test('manual URLs use the active site locale and the canonical lowercase filenames', () => {
  assert.deepEqual(manualAsset('pt-br'), { language: 'pt-BR', filename: 'manual.pt-BR.pdf', url: '/manual/manual.pt-BR.pdf' })
  assert.equal(manualAsset('en-us').url, '/manual/manual.en.pdf')
  assert.equal(manualAsset('pt-PT').url, '/manual/manual.pt-BR.pdf')
  assert.equal(gameLanguage('fr-FR'), 'en')
})

test('iframe passes the site language while preserving other query parameters and fragments', () => {
  assert.equal(localizedGameUrl('/game/latest/index.html', 'pt-br'), '/game/latest/index.html?lang=pt-BR')
  assert.equal(localizedGameUrl('/game/latest/index.html?lang=pt-BR&v=2#play', 'en-us'), '/game/latest/index.html?lang=en&v=2#play')
  assert.equal(localizedGameUrl('https://games.example/index.html?v=2', 'pt-br'), 'https://games.example/index.html?v=2&lang=pt-BR')
  assert.equal(localizedGameUrl('', 'en-us'), '')
})
