import { act, draw, esc, local, pick, shuffle } from '../util.js'
import { WORDS } from '../data/words.js'

function deal(s, used) {
  const [cat, word] = WORDS[draw(WORDS.length, used)]
  Object.assign(s, { cat, word, phase: 'play', starter: pick(s.order) })
  // Almeno due innocenti in più degli impostori, altrimenti non c'è partita.
  const k = Math.min(s.opts.impostors, Math.max(1, Math.floor((s.order.length - 1) / 2)))
  s.impostors = shuffle(s.order).slice(0, k)
}
export default {
  id: 'impostore', name: 'L’impostore', tag: 'Tutti sanno la parola, tranne uno', color: 'blue',
  min: 3, max: 20, onePhone: true,
  options: [
    { key: 'impostors', label: 'Impostori', def: 1, choices: [[1, '1'], [2, '2'], [3, '3']] },
    { key: 'hint', label: 'Aiuto all’impostore', def: true, choices: [[true, 'Categoria'], [false, 'Niente']] },
  ],
  rules: (o) => `<p>Tutti ricevono la stessa parola segreta, tranne l'impostore. Il gruppo deve smascherarlo, lui deve confondersi tra gli altri.</p>
    <h4>Il giro</h4><ul><li>Ognuno guarda la propria carta e la ricopre. Chi è senza telefono usa «Passa il telefono».</li><li>A turno si dice <b>una sola parola</b> collegata a quella segreta: chiara per i compagni, vaga per l'impostore.</li><li>Non si può dire la parola segreta, una sua parte, una traduzione o una parola già detta.</li><li>Dopo due o tre giri si discute liberamente e si vota a voce, tutti insieme al tre.</li></ul>
    <h4>Chi vince</h4><ul><li><b>Votato un innocente</b>: vince l'impostore.</li><li><b>Votato l'impostore</b>: ha un ultimo tentativo per indovinare la parola. Se ci riesce vince lui, altrimenti vince il gruppo.</li><li><b>Parità</b>: un altro giro di parole e si rivota. Alla seconda parità vince l'impostore.</li></ul>
    <h4>Con più impostori</h4><ul><li>Non si conoscono tra loro. Il gruppo vota un nome alla volta e vince se li trova tutti.</li><li>Con pochi giocatori l'app ne riduce il numero: gli innocenti sono sempre di più.</li></ul>
    <h4>Aiuto all'impostore</h4><p>${o.hint ? 'Attivo: l’impostore vede la categoria della parola.' : 'Spento: l’impostore sa solo di esserlo.'}</p>
    <h4>Casi particolari</h4><ul><li><b>Qualcuno non conosce la parola o la svela per sbaglio</b>: scoprite le carte e passate a una nuova parola.</li></ul>`,
  hostOnly: ['reveal', 'again'],
  init(ids, opts, { used }) { const s = { order: ids, opts }; deal(s, used); return s },
  actions: {
    reveal(s) { s.phase = 'reveal' },
    again(s, a, { used }) { if (s.phase === 'reveal') deal(s, used) },
  },
  leave(s, pid) {
    s.order = s.order.filter((id) => id !== pid)
    if (s.starter === pid && s.order.length) s.starter = s.order[0]
  },
  view(s, pid) {
    const bad = s.impostors.includes(pid)
    const open = s.phase === 'reveal'
    return {
      phase: s.phase, order: s.order, starter: s.starter, number: s.impostors.length,
      secret: s.order.includes(pid) ? (bad ? { impostor: true, hint: s.opts.hint ? s.cat : null } : { word: s.word }) : null,
      word: open ? s.word : null, impostors: open ? s.impostors : null,
    }
  },
  render(v, c) {
    const n = (id) => esc(c.name(id))
    if (v.phase === 'reveal') {
      return `<section class="card center"><p class="kicker">${v.impostors.length > 1 ? 'Gli impostori erano' : 'L’impostore era'}</p><h2 class="huge">${v.impostors.map(n).join(' e ')}</h2><p>La parola era <b>${esc(v.word)}</b></p></section>
        ${c.isHost ? act('Nuova parola', { t: 'again' }, 'main big') : ''}`
    }
    const sec = v.secret && (v.secret.impostor
      ? `<p class="kicker">Sei</p><h2 class="huge">L’impostore</h2>${v.secret.hint ? `<p>Categoria: <b>${esc(v.secret.hint)}</b></p>` : '<p>Fai finta di niente.</p>'}`
      : `<p class="kicker">La parola è</p><h2 class="huge">${esc(v.secret.word)}</h2>`)
    return `${secretCard(sec, c)}<p class="status">Inizia <b>${n(v.starter)}</b>. ${v.number > 1 ? `Gli impostori sono ${v.number}` : 'C’è un solo impostore'}</p>
      ${c.isHost ? `<section class="admin">${act('Svela l’impostore', { t: 'reveal' }, 'main', 'data-confirm="Svelare a tutti la parola e l’impostore?"')}</section>` : ''}`
  },
}
/** Carta coperta: si gira e si ricopre con un tocco. */
export function secretCard(html, c) {
  if (!html) return '<section class="card center"><h2>Stai guardando</h2><p>Entrerai dalla prossima partita.</p></section>'
  return c.ui.open
    ? `<section class="card center secret">${html}${local('Copri', { open: false }, 'quiet')}</section>`
    : `<button class="card back" data-ui="${esc('{"open":true}')}"><span>Tocca per vedere la tua carta</span></button>`
}
