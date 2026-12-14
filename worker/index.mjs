import { languageResponse } from '../lib/language-response.mjs'
import { gameResponse } from '../lib/game-response.mjs'

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname
    if (path === '/') {
      if (!['GET', 'HEAD'].includes(request.method)) {
        return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD', 'Cache-Control': 'no-store' } })
      }
      return languageResponse({ request })
    }
    // Existing Unity exports load embed.css relative to their own URL.
    if (path === '/game/latest/embed.css') {
      return env.ASSETS.fetch(new Request(new URL('/game-embed.css', request.url), request))
    }
    if (path.startsWith('/game/') || path.startsWith('/downloads/latest/') || path.startsWith('/manual/')) return gameResponse({ request, env })
    return env.ASSETS.fetch(request)
  }
}
