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
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
export const attr = (o) => esc(JSON.stringify(o))
/** Pulsante che invia un'azione del gioco. */
export const act = (label, action, cls = '', extra = '') =>
  `<button class="btn ${cls}" data-act="${attr(action)}" ${extra}>${label}</button>`
/** Pulsante che cambia solo ciò che si vede su questo telefono. */
export const local = (label, patch, cls = '', extra = '') =>
  `<button class="btn ${cls}" data-ui="${attr(patch)}" ${extra}>${label}</button>`
/** Prende un elemento non ancora uscito; finito il mazzo, ricomincia. */
export function draw(size, used) {
  let free = Array.from({ length: size }, (_, i) => i).filter((i) => !used.includes(i))
  if (!free.length) {
    const last = used.at(-1)
    used.length = 0
    free = Array.from({ length: size }, (_, i) => i).filter((i) => i !== last || size === 1)
  }
  const i = pick(free)
  used.push(i)
  return i
}
