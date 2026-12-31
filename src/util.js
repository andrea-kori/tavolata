// Casualità dal generatore crittografico, senza distorsioni verso i numeri bassi.
export function randInt(n) {
  const limit = Math.floor(0x100000000 / n) * n
  const buf = new Uint32Array(1)
  do { crypto.getRandomValues(buf) } while (buf[0] >= limit)
  return buf[0] % n
}
export const pick = (list) => list[randInt(list.length)]
export function shuffle(list) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = randInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
export function makeCode(len = 5) {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
  return Array.from({ length: len }, () => abc[randInt(abc.length)]).join('')
}
/** Identificativo casuale, impossibile da indovinare. */
export const makeId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
export const attr = (o) => esc(JSON.stringify(o))
/** Ripulisce ciò che arriva da un altro telefono: senza questi caratteri nessun testo può diventare codice nella pagina. */
export function clean(x, depth = 0) {
  if (typeof x === 'string') return x.slice(0, 2000).replace(/</g, '‹').replace(/>/g, '›').replace(/"/g, '”')
  if (typeof x === 'number') return Number.isFinite(x) ? x : 0
  if (typeof x === 'boolean' || x == null) return x ?? null
  if (typeof x !== 'object' || depth > 8) return null
  if (Array.isArray(x)) return x.slice(0, 500).map((y) => clean(y, depth + 1))
  return Object.fromEntries(Object.entries(x).slice(0, 500).filter(([k]) => k !== '__proto__').map(([k, y]) => [clean(k), clean(y, depth + 1)]))
}
/** Pulsante che invia un'azione del gioco. */
export const act = (label, action, cls = '', extra = '') =>
  `<button class="btn ${cls}" data-act="${attr(action)}" ${extra}>${label}</button>`
/** Pulsante che cambia solo ciò che si vede su questo telefono. */
export const local = (label, patch, cls = '', extra = '') =>
  `<button class="btn ${cls}" data-ui="${attr(patch)}" ${extra}>${label}</button>`
/** Pesca da un elenco di indici evitando quelli già usciti; quando finiscono, ricomincia. */
export function drawFrom(ids, used) {
  let free = ids.filter((i) => !used.includes(i))
  if (!free.length) {
    const last = used.at(-1)
    const rest = used.filter((i) => !ids.includes(i))
    used.splice(0, used.length, ...rest)
    free = ids.length > 1 ? ids.filter((i) => i !== last) : ids
  }
  const i = pick(free)
  used.push(i)
  return i
}
export const draw = (size, used) => drawFrom(Array.from({ length: size }, (_, i) => i), used)
