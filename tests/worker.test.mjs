import test from 'node:test'
import assert from 'node:assert/strict'
import worker from '../worker/index.mjs'

test('Worker root uses browser language and never invokes static assets', async () => {
  const env = { ASSETS: { fetch() { assert.fail('Root must run before static assets') } } }
  const response = await worker.fetch(new Request('https://houston.example/?source=test', { headers: { 'Accept-Language': 'pt-BR' } }), env)
  assert.equal(response.status, 302)
  assert.equal(response.headers.get('Location'), 'https://houston.example/pt-br?source=test')
  assert.equal(response.headers.get('Cache-Control'), 'no-store')
  assert.equal((await worker.fetch(new Request('https://houston.example/', { method: 'POST' }), env)).status, 405)
})
test('localized pages and unknown paths delegate to the static asset binding', async () => {
  for (const path of ['/en-us', '/pt-br', '/favicon.svg', '/missing']) {
    let seen
    const request = new Request('https://houston.example' + path)
    const response = await worker.fetch(request, { ASSETS: { fetch(input) { seen = input; return new Response('static', { status: path === '/missing' ? 404 : 200 }) } } })
    assert.equal(seen, request)
    assert.equal(response.status, path === '/missing' ? 404 : 200)
  }
})
test('game requests use R2 and never fall through to static assets', async () => {
  let key
  const response = await worker.fetch(new Request('https://houston.example/game/latest/index.html'), {
    ASSETS: { fetch() { assert.fail('Game must come from R2') } },
    GAME_BUCKET: { get: async input => {
      key = input
      return { size: 4, body: 'game', httpEtag: '"current"', writeHttpMetadata(headers) { headers.set('Content-Type', 'text/html') } }
    } }
  })
  assert.equal(key, 'game/latest/index.html')
  assert.equal(await response.text(), 'game')
  assert.equal(response.headers.get('Cache-Control'), 'no-cache')
})

test('published Unity HTML gets its embed CSS from the site deploy', async () => {
  const response = await worker.fetch(new Request('https://houston.example/game/latest/embed.css'), {
    ASSETS: { fetch(request) {
      assert.equal(new URL(request.url).pathname, '/game-embed.css')
      return new Response('site CSS')
    } },
    GAME_BUCKET: { get() { assert.fail('Embed CSS must come from the site deploy') } }
  })
  assert.equal(await response.text(), 'site CSS')
})

test('manual links with fresh timestamps read the latest R2 PDF under the same key', async () => {
  const keys = []
  let edition = 'old'
  const get = async key => {
    keys.push(key)
    return { size: edition.length, body: edition, httpEtag: '"' + edition + '"', writeHttpMetadata() {} }
  }
  const env = {
    ASSETS: { fetch() { assert.fail('Manual must come from R2') } },
    GAME_BUCKET: { get, head: get }
  }
  const url = 'https://houston.example/manual/manual.pt-BR.pdf'
  const first = await worker.fetch(new Request(url + '?v=123'), env)
  assert.equal(first.headers.get('Content-Type'), 'application/pdf')
  assert.equal(first.headers.get('Cache-Control'), 'no-store')
  assert.equal(await first.text(), 'old')
  edition = 'new'
  const second = await worker.fetch(new Request(url + '?v=124', { headers: { 'If-None-Match': first.headers.get('ETag') } }), env)
  assert.equal(second.status, 200)
  assert.equal(await second.text(), 'new')
  const head = await worker.fetch(new Request(url, { method: 'HEAD' }), env)
  assert.equal(head.status, 200)
  assert.equal(head.headers.get('Content-Length'), '3')
  assert.equal(head.body, null)
  assert.deepEqual(keys, Array(3).fill('manual/manual.pt-BR.pdf'))
  assert.equal((await worker.fetch(new Request('https://houston.example/manual/other.pdf'), env)).status, 404)
})
