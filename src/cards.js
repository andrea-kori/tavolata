// Carte italiane: numero da 0 a 39. Il seme è c / 10, il valore da 1 a 10 (8 fante, 9 cavallo, 10 re).
import { shuffle } from './util.js'

export const SUITS = ['denari', 'coppe', 'spade', 'bastoni']
export const suit = (c) => Math.floor(c / 10)
export const val = (c) => (c % 10) + 1
const NAMES = ['', 'asso', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'fante', 'cavallo', 're']
export const cardName = (c) => `${NAMES[val(c)]} di ${SUITS[suit(c)]}`
export const theCard = (c) => `${val(c) === 1 ? 'l’' : 'il '}${cardName(c)}`
export const newDeck = () => shuffle(Array.from({ length: 40 }, (_, i) => i))
export const isCard = (c) => Number.isInteger(c) && c >= 0 && c < 40

/** Disegni dei semi, messi una volta sola nella pagina e richiamati da ogni carta. */
export const SYMBOLS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
<symbol id="seme0" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#b9770a"/><circle cx="12" cy="12" r="9.600" fill="#ffc93f"/><circle cx="12" cy="12" r="6.600" fill="none" stroke="#b9770a" stroke-width="1.300"/><path d="M12 6.800l1.500 3.500 3.700.3-2.800 2.500.9 3.700-3.300-2-3.300 2 .9-3.700-2.800-2.500 3.700-.3Z" fill="#cf3a23"/></symbol>
<symbol id="seme1" viewBox="0 0 24 24"><path d="M4 3h16c0 6-2 10-6.300 11.200V18H17v3H7v-3h3.300v-3.800C6 13 4 9 4 3Z" fill="#cf2f1c"/><path d="M4 3h16l-.3 3H4.300Z" fill="#ffc93f"/><path d="M7 8c.5 2 1.500 3.300 3 4" stroke="#fff" stroke-width="1.400" fill="none" stroke-linecap="round" opacity=".7"/></symbol>
<symbol id="seme2" viewBox="0 0 24 24"><path d="M12 1l2.500 3.500V15h-5V4.500Z" fill="#7fb4e6"/><path d="M12 1v14H9.500V4.500Z" fill="#3a78b8"/><rect x="6" y="14.500" width="12" height="2.800" rx="1.400" fill="#e0a01b"/><rect x="10.700" y="17" width="2.600" height="4" fill="#8c4a1d"/><circle cx="12" cy="21.700" r="1.800" fill="#e0a01b"/></symbol>
<symbol id="seme3" viewBox="0 0 24 24"><path d="M10.200 23 8 7.500C7.600 3.500 9.500 1 12 1s4.400 2.500 4 6.500L13.800 23Z" fill="#3f8f3a"/><path d="M10.200 23 8 7.500C7.600 3.500 9.500 1 12 1c-1 3-.9 14-.2 22Z" fill="#2a6b29"/><circle cx="8" cy="9" r="1.900" fill="#7a4a1e"/><circle cx="15.600" cy="12.500" r="1.700" fill="#7a4a1e"/><circle cx="12.600" cy="5" r="1.500" fill="#7a4a1e"/></symbol></svg>`.replace(/(\.\d)00/g, '$1')

const L = 18.5, R = 41.5
const PIPS = { 2: [[30, 30], [30, 67]], 3: [[30, 25], [30, 48], [30, 71]], 4: [[L, 33], [R, 33], [L, 65], [R, 65]], 5: [[L, 30], [R, 30], [30, 48], [L, 67], [R, 67]], 6: [[L, 27], [R, 27], [L, 48], [R, 48], [L, 69], [R, 69]], 7: [[L, 27], [R, 27], [30, 38], [L, 50], [R, 50], [L, 71], [R, 71]] }
const DRESS = ['#d99a12', '#b32c17', '#2f69a8', '#2f7a2c']
const face = (y) => `<circle cx="30" cy="${y}" r="8" fill="#f3c79f"/><circle cx="27.200" cy="${y}" r="1" fill="#33211a"/><circle cx="32.800" cy="${y}" r="1" fill="#33211a"/><path d="M27.500 ${y + 3.6}q2.500 1.800 5 0" stroke="#33211a" fill="none" stroke-linecap="round"/>`
function figure(v, s) {
  const d = DRESS[s]
  if (v === 8) return `<path d="M15 78c0-17 6-26 15-26s15 9 15 26Z" fill="${d}"/><path d="M30 53v25" stroke="#fff6" stroke-width="3"/>${face(44)}<path d="M20 39c1-8 6-11 11-11 6 0 9 5 9 10Z" fill="${d}"/><path d="M38 33c5-2 7-7 5-12-5 2-8 6-8 10Z" fill="#fff" stroke="#c9b48a"/>`
  if (v === 9) return `<path d="M16 78c-1-14 4-21 9-26l-9 3c-4 1-6-4-3-6l14-12 2-8 5 6c10 4 14 14 12 27l-1 16Z" fill="#8a5a33"/><path d="M34 35c9 5 13 14 11 27l-1 16h-6c4-16 2-31-4-43Z" fill="#4d2f19"/><circle cx="27" cy="44" r="1.700" fill="#1d120b"/><path d="M17 54 30 47l6 12" stroke="${d}" stroke-width="3" fill="none" stroke-linejoin="round"/><path d="M17 78c4-10 20-12 27-4v4Z" fill="${d}"/>`
  return `<path d="M12 78c0-18 7-27 18-27s18 9 18 27Z" fill="${d}"/><path d="M24 52h12l-3 26h-6Z" fill="#fff"/><path d="M22 45c0 9 3 14 8 14s8-5 8-14Z" fill="#8a5a33"/>${face(43)}<path d="M19 37V22l6 6 5-9 5 9 6-6v15Z" fill="#ffc93f" stroke="#b9770a" stroke-width="1.200" stroke-linejoin="round"/>`
}
const drawings = new Map()
function drawing(c) {
  if (!drawings.has(c)) {
    const s = suit(c), v = val(c)
    const use = (x, y, k) => `<use href="#seme${s}" x="${x - k / 2}" y="${y - k / 2}" width="${k}" height="${k}"/>`
    const corner = `<text x="5" y="14">${v < 8 ? v : 'FCR'[v - 8]}</text>`
    const body = v === 1 ? use(30, 48, 40) : v < 8 ? PIPS[v].map(([x, y]) => use(x, y, v < 5 ? 20 : 17)).join('') : `${figure(v, s)}${use(49, 15, 15)}<text class="nome" x="30" y="90">${['Fante', 'Cavallo', 'Re'][v - 8]}</text>`
    drawings.set(c, `<svg viewBox="0 0 60 96" aria-hidden="true">${corner}${v < 8 ? `<g transform="rotate(180 30 48)">${corner}</g>` : ''}${body}</svg>`)
  }
  return drawings.get(c)
}
export const card = (c, cls = '') => `<span class="carta ${cls}" role="img" aria-label="${cardName(c)}">${drawing(c)}</span>`
export const backs = (n) => `<span class="dorsi" aria-label="${n} carte coperte">${'<i></i>'.repeat(Math.min(n, 4))}</span>`

/** Squadre: in quattro si può giocare a coppie, seduti di fronte. */
export const teamsOf = (order, pairs) => (pairs && order.length === 4 ? [[order[0], order[2]], [order[1], order[3]]] : order.map((id) => [id]))
export const teamOf = (s, id) => s.teams.findIndex((t) => t.includes(id))
