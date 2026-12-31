import { act, esc } from '../util.js'
import { CREDIT, SUITS, backs, card, isCard, newDeck, suit, teamOf, teamsOf, theCard, val } from '../cards.js'
import { cardSeats, hand, podium, teamNames, teamScore } from '../parts.js'

const POINTS = [0, 11, 0, 10, 0, 0, 0, 0, 2, 3, 4]
const FORCE = [0, 10, 1, 9, 2, 3, 4, 5, 6, 7, 8] // asso, tre, re, cavallo, fante, sette… due
export const points = (cards) => cards.reduce((a, c) => a + POINTS[val(c)], 0)
/** Posizione della carta che vince la mano. */
export function best(cards, trump) {
  let w = 0
  cards.forEach((c, i) => {
    const b = cards[w]
    if (suit(c) === suit(b) ? FORCE[val(c)] > FORCE[val(b)] : suit(c) === trump) w = i
  })
  return w
}
function deal(s) {
  let deck = newDeck()
  if (s.order.length === 3) deck = deck.filter((c) => c !== 11) // in tre si toglie il due di coppe
  s.hands = Object.fromEntries(s.order.map((id) => [id, deck.splice(0, 3)]))
  s.trump = deck.shift()
  s.deck = [...deck, s.trump] // la briscola scoperta si pesca per ultima
  s.taken = s.teams.map(() => [])
  s.trick = []
  s.last = null
  s.count = null
  s.phase = 'play'
  s.at = (s.dealer + 1) % s.order.length
}
export default {
  id: 'briscola', name: 'Briscola', tag: 'Carte siciliane, anche a coppie', color: 'brick', phones: 'tutti',
  min: 2, max: 4, seats: true,
  options: [
    { key: 'goal', label: 'Vince chi arriva a', def: 2, choices: [[1, '1 partita'], [2, '2 partite'], [3, '3 partite'], [5, '5 partite']] },
    { key: 'pairs', label: 'Se siete in quattro', def: true, choices: [[true, 'A coppie'], [false, 'Tutti contro tutti']] },
  ],
  rules: (o) => `<p>Si vincono le carte più ricche giocando una carta a testa. In tutto ci sono <b>120 punti</b>: vince la partita chi ne prende di più. Ognuno vede <b>solo le proprie carte</b>.</p>
    <h4>Quanto valgono</h4><ul><li><b>Asso 11</b>, <b>tre 10</b>, <b>re 4</b>, <b>cavallo 3</b>, <b>fante 2</b>. Le altre carte zero.</li><li>L’ordine di forza è: asso, tre, re, cavallo, fante, sette, sei, cinque, quattro, due.</li></ul>
    <h4>L’inizio</h4><ul><li>3 carte a testa, poi si scopre una carta: il suo seme è la <b>briscola</b> e batte tutti gli altri.</li><li>Inizia chi siede dopo il mazziere, che cambia a ogni partita.</li></ul>
    <h4>La mano</h4><ul><li>A turno ognuno gioca una carta. <b>Non c’è obbligo</b> di rispondere allo stesso seme.</li><li>Se ci sono briscole, vince la più forte.</li><li>Se non ce ne sono, vince la carta più forte del seme giocato <b>per primo</b>.</li><li>Chi vince prende le carte, pesca per primo e inizia la mano dopo.</li></ul>
    <h4>La fine</h4><ul><li>La briscola scoperta è l’ultima carta a essere pescata. Poi si giocano le carte rimaste.</li><li>L’app conta i punti. In due o a coppie servono almeno <b>61 punti</b>; con 60 pari non vince nessuno.</li><li>Vince chi arriva per primo a <b>${o.goal === 1 ? 'una partita vinta' : `${o.goal} partite vinte`}</b>.</li></ul>
    <h4>In tre e in quattro</h4><ul><li><b>In tre</b> si toglie il due di coppe e vince chi ha più punti.</li><li><b>In quattro</b> ${o.pairs ? 'si gioca a coppie: chi siede di fronte è il tuo compagno e i punti si sommano' : 'ognuno gioca per sé e vince chi ha più punti'}.</li></ul>
    <h4>Casi particolari</h4><ul><li><b>Primo posto a pari punti</b>: quella partita non conta e se ne gioca un’altra.</li><li><b>Segni tra compagni</b>: decidete voi prima di iniziare se si può parlare o farsi i segni.</li><li><b>Siete più di quattro</b>: l’amministratore sceglie chi gioca, gli altri guardano.</li><li><b>Qualcuno è senza telefono</b>: quando tocca a lui l’amministratore gli passa il suo. Al ritorno le carte sono coperte.</li><li><b>Qualcuno lascia</b>: la partita si chiude.</li></ul>${CREDIT}`,
  hostOnly: ['next', 'extend'],
  init(ids, opts) {
    const teams = teamsOf(ids, opts.pairs)
    const s = { order: ids, opts, teams, score: teams.map(() => 0), round: 1, move: 0, dealer: ids.length - 1, winner: null }
    deal(s)
    return s
  },
  actions: {
    play(s, a, { pid }) {
      if (s.phase !== 'play' || s.order[s.at] !== pid || !isCard(a.card) || !s.hands[pid].includes(a.card)) return
      s.hands[pid] = s.hands[pid].filter((c) => c !== a.card)
      s.trick.push({ id: pid, card: a.card })
      s.move++
      s.at = (s.at + 1) % s.order.length
      if (s.trick.length < s.order.length) return
      const won = s.trick[best(s.trick.map((t) => t.card), suit(s.trump))].id
      const cards = s.trick.map((t) => t.card)
      s.taken[teamOf(s, won)].push(...cards)
      s.last = { cards: s.trick, id: won, pts: points(cards) }
      s.trick = []
      s.at = s.order.indexOf(won)
      if (s.deck.length) for (let i = 0; i < s.order.length; i++) s.hands[s.order[(s.at + i) % s.order.length]].push(s.deck.shift())
      if (s.order.some((id) => s.hands[id].length)) return
      const total = s.taken.map(points)
      const m = Math.max(...total)
      const first = total.filter((x) => x === m).length === 1 ? total.indexOf(m) : null
      if (first !== null) s.score[first]++
      s.count = { total, first }
      if (first !== null && s.score[first] >= s.opts.goal) s.winner = first
      s.phase = 'count'
    },
    next(s) {
      if (s.phase !== 'count') return
      if (s.winner !== null) { s.phase = 'over'; return }
      s.round++
      s.dealer = (s.dealer + 1) % s.order.length
      deal(s)
    },
    extend(s) {
      if (s.phase !== 'over' || s.gone) return
      s.opts.goal = Math.max(...s.score) + 2
      s.winner = null
      s.round++
      s.dealer = (s.dealer + 1) % s.order.length
      deal(s)
    },
  },
  leave(s, pid) {
    if (!s.order.includes(pid)) return
    s.gone = true // senza uno dei giocatori non si può continuare, ma un risultato già deciso resta
    if (s.phase !== 'over' && s.winner === null) s.broken = true
    s.phase = 'over'
  },
  view(s, pid) {
    return {
      phase: s.phase, round: s.round, opts: s.opts, order: s.order, teams: s.teams, score: s.score, trump: s.trump, deck: s.deck.length, trick: s.trick,
      mine: s.phase === 'play' && s.order.includes(pid) ? s.hands[pid] : null, left: Object.fromEntries(s.order.map((id) => [id, s.hands[id].length])),
      now: s.phase === 'play' ? s.order[s.at] : null, last: s.last, move: s.move, count: s.count, winner: s.winner, broken: !!s.broken, gone: !!s.gone,
    }
  },
  animate: (a, b) => (a.move !== b.move ? { ms: 650, key: 'moved', quiet: true } : null),
  render(v, c) {
    if (v.phase === 'over') {
      return `${v.broken ? '<section class="card center"><h2>Partita interrotta</h2><p>Un giocatore ha lasciato il tavolo.</p></section>' : podium('Vince la briscola', v.teams[v.winner], c)}
        ${teamScore(v, c, 'Partite vinte')}${c.isHost ? `${v.gone ? '' : act('Continua: altre 2 vittorie', { t: 'extend' }, 'good')}${c.players.filter((p) => v.order.includes(p.id)).length < 2 ? '<p class="note">Per un’altra partita scegli i giocatori da «Cambia gioco».</p>' : act('Ricomincia da zero', { room: 1, t: 'start', game: 'briscola', opts: v.opts, players: v.order }, 'main')}` : ''}`
    }
    if (v.phase === 'count') {
      return `<section class="card conta"><h2>${v.count.first === null ? 'Pari, non vince nessuno' : v.teams.length === 2 ? 'Partita finita' : 'Fine della partita'}</h2><table><tbody>${v.teams.map((t, i) => `<tr class="${v.count.first === i ? 'sum' : ''}"><th>${teamNames(t, c)}</th><td>${v.count.total[i]} punti</td></tr>`).join('')}</tbody></table></section>
        ${c.isHost ? act(v.winner !== null ? 'Vedi chi ha vinto' : 'Prossima partita', { t: 'next' }, 'main big') : `<p class="wait">${c.who(c.hostId)} continua tra poco</p>`}${teamScore(v, c, 'Partite vinte')}`
    }
    const sel = v.mine?.includes(c.ui.sel) && !c.ui.hide ? c.ui.sel : null
    const done = !v.trick.length && v.last
    const cards = done ? v.last.cards : v.trick
    const go = sel !== null && v.now === c.me ? `<div class="scelte">${act(`Gioca ${theCard(sel)}`, { t: 'play', card: sel }, 'main')}</div>` : ''
    return `${cardSeats(v, c)}
      <section class="tavolo still"><div class="briscola"><div><small>Briscola: <b>${SUITS[suit(v.trump)]}</b></small>${card(v.trump, v.deck ? 'mini' : 'mini spenta')}</div><p class="mazzo">${v.deck ? `${backs(v.deck)} ${v.deck} nel mazzo` : 'Mazzo finito'}</p></div>
      <div class="terra">${cards.map((t, i) => `<figure class="${done && t.id === v.last.id ? 'vince' : done ? 'persa' : ''}">${card(t.card, c.ui.moved && i === cards.length - 1 ? 'nuova' : '')}<figcaption>${esc(c.name(t.id))}</figcaption></figure>`).join('') || '<p>Gioca la prima carta</p>'}</div>
      ${done ? `<p class="mossa">${esc(c.name(v.last.id))} prende la mano: ${v.last.pts} ${v.last.pts === 1 ? 'punto' : 'punti'}</p>` : ''}</section>
      ${hand(v, c, sel)}${go}${teamScore(v, c, 'Partite vinte')}`
  },
}
