// Il nome comprende la cartella: due copie dell'app sullo stesso dominio non si toccano.
const MINE = `tavolata-${new URL(self.registration.scope).pathname}|`
const CACHE = `${MINE}__VERSION__`
const FILES = __FILES__
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()))
})
self.addEventListener('activate', (e) => {
  // Si tiene anche la versione precedente, per le schede ancora aperte.
  e.waitUntil(caches.keys().then((keys) => {
    const old = keys.filter((k) => k.startsWith(MINE) && k !== CACHE).slice(0, -1)
    const legacy = keys.filter((k) => /^tavolata-[0-9a-f]{12}$/.test(k))
    return Promise.all([...old, ...legacy].map((k) => caches.delete(k)))
  }).then(() => self.clients.claim()))
})
const saved = async (request, options) => (await (await caches.open(CACHE)).match(request, options)) ?? caches.match(request, options)
/** Prima la rete, per avere l'ultima versione. Se manca, è lenta o dà errore si usa la copia salvata. */
async function page(request) {
  const net = fetch(request)
  net.catch(() => {})
  try {
    const r = await Promise.race([net, new Promise((_, no) => setTimeout(() => no(new Error('lenta')), 4000))])
    if (r.status < 500) return r
  } catch { /* si passa alla copia */ }
  return (await saved('./', { ignoreVary: true })) ?? net
}
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== location.origin) return
  e.respondWith(e.request.mode === 'navigate' ? page(e.request) : saved(e.request, { ignoreSearch: true, ignoreVary: true }).then((r) => r || fetch(e.request)))
})
