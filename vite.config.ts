import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import { readDeck } from './scripts/content'

function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

function deckContent(inline: boolean): Plugin {
  const name = '\0virtual:deck'
  return {
    name: 'deck-content',
    resolveId(id) { if (id === 'virtual:deck') return name },
    async load(id) {
      if (id !== name) return
      for (const directory of ['content', 'content/slides']) this.addWatchFile(resolve(directory))
      return `export default ${JSON.stringify(await readDeck({ inline }))}`
    },
    async transformIndexHtml(html) {
      const deck = await readDeck({ inline })
      const og = deck.openGraph
      const meta = [
        `<title>${escapeHtml(deck.title)} — ${escapeHtml(deck.event)}</title>`,
        `<meta name="description" content="${escapeHtml(og.description)}">`,
        ...Object.entries({
          title: og.title, description: og.description,
          image: new URL(og.image, og.site).href,
        }).map(([key, value]) => `<meta property="og:${key}" content="${escapeHtml(value)}">`),
      ].join('\n    ')
      return html.replace('lang="fr"', `lang="${escapeHtml(deck.language)}"`)
        .replace('%DECK_META%', () => meta)
        .replace('%DECK_NOSCRIPT%', () => `<noscript><h1>${escapeHtml(deck.title)}</h1><p>${escapeHtml(deck.interface.noScript)}</p></noscript>`)
    },
    configureServer(server) {
      server.watcher.on('all', (_event, path) => {
        if (!path.startsWith(resolve('content') + '/')) return
        const module = server.moduleGraph.getModuleById(name)
        if (module) server.moduleGraph.invalidateModule(module)
        server.ws.send({ type: 'full-reload' })
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const inline = mode === 'offline'
  return {
    base: './',
    plugins: [deckContent(inline)],
    publicDir: inline ? false : 'public',
    build: {
      outDir: inline ? 'dist-offline' : 'dist',
      assetsInlineLimit: inline ? Number.MAX_SAFE_INTEGER : 4096,
      modulePreload: false,
      // The autonomous copy intentionally embeds its media in one bundle.
      chunkSizeWarningLimit: inline ? 2000 : 500,
    },
  }
})
