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

/** Carte siciliane originali: un'unica immagine con dieci carte per riga e un seme per riga. */
export const card = (c, cls = '') => `<span class="carta ${cls}" role="img" aria-label="${cardName(c)}" style="--c:${c % 10};--r:${suit(c)}"></span>`
/** L'autore delle scansioni va sempre citato: lo chiede la licenza. */
export const CREDIT = '<h4>Le carte</h4><p>Mazzo siciliano originale. Scansioni di <a href="https://commons.wikimedia.org/wiki/Category:Sicily_deck" target="_blank" rel="noopener">Matsoftware, Wikimedia Commons</a>, ritagliate, con licenza <a href="https://creativecommons.org/licenses/by-sa/3.0/deed.it" target="_blank" rel="noopener">CC BY-SA 3.0</a>.</p>'
export const backs = (n) => `<span class="dorsi" aria-label="${n} carte coperte">${'<i></i>'.repeat(Math.min(n, 4))}</span>`

/** Squadre: in quattro si può giocare a coppie, seduti di fronte. */
export const teamsOf = (order, pairs) => (pairs && order.length === 4 ? [[order[0], order[2]], [order[1], order[3]]] : order.map((id) => [id]))
export const teamOf = (s, id) => s.teams.findIndex((t) => t.includes(id))
