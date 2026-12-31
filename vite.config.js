import { defineConfig } from 'vite'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

// Genera sw.js con l'elenco esatto dei file: dopo la prima visita l'app si apre anche senza rete.
function offline() {
  return {
    name: 'offline-sw', apply: 'build', enforce: 'post',
    generateBundle(_, bundle) {
      const hash = createHash('sha256')
      const files = []
      for (const [name, f] of Object.entries(bundle)) {
        files.push(name)
        hash.update(name).update(f.type === 'chunk' ? f.code : f.source)
      }
      for (const d of readdirSync('public', { recursive: true, withFileTypes: true })) {
        if (!d.isFile()) continue
        const path = join(d.parentPath, d.name)
        files.push(path.replaceAll('\\', '/').replace(/^public\//, ''))
        hash.update(files.at(-1)).update(readFileSync(path))
      }
      const template = readFileSync('scripts/sw.template.js', 'utf8')
      hash.update(template)
      this.emitFile({
        type: 'asset', fileName: 'sw.js',
        source: template.replace('__VERSION__', hash.digest('hex').slice(0, 12)).replace('__FILES__', JSON.stringify(['./', ...files])),
      })
    },
  }
}
// Percorsi relativi: funziona in una sottocartella (GitHub Pages) e dentro un'app Capacitor.
export default defineConfig({ base: './', plugins: [offline()] })
