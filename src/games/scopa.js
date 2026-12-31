import { act, esc } from '../util.js'
import { CREDIT, backs, card, isCard, newDeck, suit, teamOf, teamsOf, theCard, val } from '../cards.js'
import { cardSeats, hand, podium, teamNames, teamScore } from '../parts.js'

const SETTEBELLO = 6, RE_BELLO = 9
const PRIME = [0, 16, 12, 13, 14, 15, 18, 21, 10, 10, 10]

/** Tutte le prese possibili con una carta. Se a terra c'è una carta uguale, la somma non è permessa. */
export function takes(c, table, aceAll) {
  const same = table.filter((x) => val(x) === val(c)).map((x) => [x])
  if (same.length) return same
  if (aceAll && val(c) === 1) return table.length ? [[...table]] : []
  const out = []
  const walk = (i, left, got) => {
    if (!left) return void out.push(got)
    for (let j = i; j < table.length; j++) if (val(table[j]) <= left) walk(j + 1, left - val(table[j]), [...got, table[j]])
  }
  walk(0, val(c), [])
  return out
}
/** Primiera: la carta migliore di ogni seme. Senza tutti e quattro i semi non si concorre. */
export function prime(cards) {
  const best = [0, 0, 0, 0]
  for (const c of cards) best[suit(c)] = Math.max(best[suit(c)], PRIME[val(c)])
  return best.every(Boolean) ? best.reduce((a, b) => a + b) : 0
}
/** Cocci d'oro: dall'asso al sette quanti ne sono disegnati, donna, cavallo e re uno ciascuno. In tutto 31. */
export const cocci = (cards) => cards.filter((c) => suit(c) === 0).reduce((n, c) => n + (val(c) <= 7 ? val(c) : 1), 0)
/** Punti della smazzata per ogni squadra. */
export function countHand(won, scope, opts) {
  const top = (list) => { const m = Math.max(...list); return list.map((x) => (m > 0 && x === m && list.filter((y) => y === m).length === 1 ? 1 : 0)) }
  const cards = won.map((w) => w.length), coins = won.map((w) => w.filter((c) => suit(c) === 0).length), primes = won.map(prime)
  const has = (c) => won.map((w) => (w.includes(c) ? 1 : 0))
  const shards = won.map(cocci)
  const rows = opts.points === 'catania' ? [['Carte', cards, top(cards)], ['Cocci d’oro', shards, top(shards)], ['Sette d’oro', null, has(SETTEBELLO)], ['Donna d’oro', null, has(7)], ['Cavallo d’oro', null, has(8)], ['Re d’oro', null, has(RE_BELLO)], ['Scope', null, [...scope]]]
    : [['Carte', cards, top(cards)], ['Denari', coins, top(coins)], ['Settebello', null, won.map((w) => (w.includes(SETTEBELLO) ? 1 : 0))], ['Primiera', primes, top(primes)], ['Scope', null, [...scope]]]
  if (opts.napola) {
    rows.push(['Napola', null, won.map((w) => { let n = 0; while (n < 10 && w.includes(n)) n++; return n >= 3 ? n : 0 })])
  }
  // Nella catanese il re d'oro vale già un punto: non si conta due volte.
  if (opts.rebello && opts.points !== 'catania') rows.push(['Re bello', null, has(RE_BELLO)])
  return { rows, total: won.map((_, i) => rows.reduce((a, r) => a + r[2][i], 0)) }
}
function deal(s) {
  const n = s.order.length
  do {
    s.deck = newDeck()
    s.table = s.deck.splice(0, 4)
  } while (s.table.filter((c) => val(c) === 10).length >= 3)
  s.won = s.teams.map(() => [])
  s.scope = s.teams.map(() => 0)
  s.taker = null
  s.last = null
  s.count = null
  s.phase = 'play'
  s.at = (s.dealer + 1) % n
  give(s)
}
function give(s) { for (const id of s.order) s.hands[id] = s.deck.splice(0, 3) }

export default {
  id: 'scopa', name: 'Scopa', tag: 'Con le carte siciliane originali', color: 'gold', phones: 'tutti',
  min: 2, max: 4, seats: true,
  options: [
    { key: 'points', label: 'Come si contano i punti', def: 'classica', choices: [['classica', 'Classica, 4 punti'], ['catania', 'Catanese, 6 punti']] },
    { key: 'goal', label: 'Si vince a', def: 11, choices: [[11, '11 punti'], [16, '16 punti'], [21, '21 punti']] },
    { key: 'pairs', label: 'Se siete in quattro', def: true, choices: [[true, 'A coppie'], [false, 'Tutti contro tutti']] },
    { key: 'ace', label: 'Asso piglia tutto', def: false, choices: [[true, 'Sì'], [false, 'No']] },
    { key: 'napola', label: 'Napola', def: false, choices: [[true, 'Sì'], [false, 'No']] },
    { key: 'rebello', label: 'Re bello', def: false, choices: [[true, 'Sì'], [false, 'No']] },
  ],
  rules: (o) => `<p>Prendi le carte a terra con quelle che hai in mano. Vince chi arriva per primo a <b>${o.goal} punti</b>. Ognuno vede <b>solo le proprie carte</b>; quelle a terra le vedono tutti.</p>
    <h4>Le carte</h4><ul><li>Sono 40: denari, coppe, spade e bastoni. Il fante vale 8, il cavallo 9, il re 10.</li><li>Si ricevono 3 carte a testa, con 4 carte scoperte a terra. Finite le carte in mano, se ne ricevono altre 3.</li><li>Inizia chi siede dopo il mazziere, che cambia a ogni smazzata.</li></ul>
    <h4>Il turno</h4><ul><li>Tocca una carta: l’app mostra che cosa può prendere. Poi conferma.</li><li>Prendi una carta dello <b>stesso valore</b> oppure più carte che <b>sommate</b> danno quel valore.</li><li>Se a terra c’è una carta uguale, devi prendere quella e non la somma.</li><li>Se la carta può prendere, <b>deve</b> prendere. Se le prese possibili sono più di una, scegli tu.</li><li>Se non prende niente, resta a terra.</li></ul>
    <h4>La scopa</h4><ul><li>Se prendi <b>tutte</b> le carte a terra fai scopa: un punto.</li><li>L’ultima carta della smazzata non vale mai come scopa.</li></ul>
    <h4>I punti, li conta l’app</h4>${o.points === 'catania'
    ? '<p><b>Scopa catanese</b>: ogni smazzata mette in palio 6 punti, più le scope. Non ci sono primiera né denari.</p><ul><li><b>Sette d’oro</b>: un punto a chi lo prende.</li><li><b>Donna d’oro</b> (il fante): un punto.</li><li><b>Cavallo d’oro</b>: un punto.</li><li><b>Re d’oro</b>: un punto.</li><li><b>Carte</b>: un punto a chi ne ha prese di più.</li><li><b>Cocci d’oro</b>: un punto a chi ne ha di più. Non si contano le carte d’oro ma i cocci disegnati: il sette ne ha 7, il sei 6 e così via fino all’asso, che ne ha 1. Donna, cavallo e re ne hanno 1 ciascuno. In tutto sono 31.</li><li><b>Scope</b>: un punto ciascuna, in più.</li>'
    : '<p><b>Scopa classica</b>: ogni smazzata mette in palio 4 punti, più le scope.</p><ul><li><b>Carte</b>: un punto a chi ne ha prese di più.</li><li><b>Denari</b>: un punto a chi ha preso più carte di denari.</li><li><b>Settebello</b>: un punto a chi ha il sette di denari.</li><li><b>Primiera</b>: un punto a chi ha la somma più alta con la carta migliore di ogni seme. Il sette vale 21, il sei 18, l’asso 16, il cinque 15, il quattro 14, il tre 13, il due 12, le figure 10. Servono tutti e quattro i semi.</li><li><b>Scope</b>: un punto ciascuna, in più.</li>'}<li>In caso di parità quel punto non va a nessuno.</li></ul>
    <h4>Asso piglia tutto ${o.ace ? '(attivo)' : '(spento)'}</h4><p>Cambia quello che fa l’asso quando lo giochi.</p><ul><li>L’asso prende <b>tutte le carte a terra</b>, qualunque valore abbiano, ma non vale come scopa.</li><li>Se a terra c’è già un asso, prende solo quello.</li><li>Se a terra non c’è niente, l’asso resta lì.</li><li>Da spento, l’asso vale 1 e prende solo un altro asso.</li></ul>
    <h4>Napola ${o.napola ? '(attiva)' : '(spenta)'}</h4><p>Sono punti in più per chi prende le carte d’oro <b>in fila, partendo dall’asso</b>.</p><ul><li>Con asso, due e tre d’oro si fanno <b>3 punti</b>.</li><li>Ogni carta successiva senza interruzioni ne aggiunge uno: con anche il quattro sono 4, con anche il cinque 5, fino a 10 se le hai tutte.</li><li>Se manca una delle prime tre non vale niente. Se la fila si interrompe, le carte dopo non contano. Esempio: asso, due, tre e cinque d’oro valgono 3.</li></ul>
    <h4>Re bello ${o.points === 'catania' ? '(già compreso)' : o.rebello ? '(attivo)' : '(spento)'}</h4><p>${o.points === 'catania' ? 'È il punto a chi prende il re d’oro. La Scopa catanese lo conta già, quindi questa scelta non cambia niente.' : 'Chi prende il <b>re di denari</b> fa un punto in più, come succede con il settebello.'}</p>
    <h4>In quattro</h4><p>${o.pairs ? 'Si gioca a coppie: chi siede di fronte è il tuo compagno e i punti si sommano.' : 'Ognuno gioca per sé.'}</p>
    <h4>Casi particolari</h4><ul><li><b>Carte rimaste a terra alla fine</b>: vanno a chi ha preso per ultimo, senza scopa.</li><li><b>Tre o quattro re a terra all’inizio</b>: l’app ridà le carte.</li><li><b>Più giocatori arrivano a ${o.goal} insieme</b>: vince chi ha più punti. Se sono pari si gioca un’altra smazzata.</li><li><b>Siete più di quattro</b>: l’amministratore sceglie chi gioca, gli altri guardano.</li><li><b>Qualcuno è senza telefono</b>: quando tocca a lui l’amministratore gli passa il suo. Al ritorno le carte sono coperte.</li><li><b>Qualcuno lascia la partita</b>: la partita si chiude, perché le sue carte mancherebbero agli altri.</li></ul>${CREDIT}`,
  hostOnly: ['next', 'extend'],
  init(ids, opts) {
    const teams = teamsOf(ids, opts.pairs)
    const s = { order: ids, opts, teams, score: teams.map(() => 0), round: 1, move: 0, dealer: ids.length - 1, hands: {}, winner: null }
    deal(s)
    return s
  },
  actions: {
    play(s, a, { pid }) {
      if (s.phase !== 'play' || s.order[s.at] !== pid || !isCard(a.card) || !s.hands[pid].includes(a.card)) return
      const can = takes(a.card, s.table, s.opts.ace)
      const want = Array.isArray(a.take) ? a.take : []
      const took = can.find((t) => t.length === want.length && t.every((c) => want.includes(c)))
      if (can.length && !took) return
      s.hands[pid] = s.hands[pid].filter((c) => c !== a.card)
      s.move++
      const team = teamOf(s, pid)
      const end = !s.deck.length && s.order.every((id) => !s.hands[id].length)
      let scopa = false
      if (took) {
        s.table = s.table.filter((c) => !took.includes(c))
        s.won[team].push(a.card, ...took)
        s.taker = team
        scopa = !s.table.length && !end && !(s.opts.ace && val(a.card) === 1)
        if (scopa) s.scope[team]++
      } else s.table.push(a.card)
      s.last = { id: pid, card: a.card, took: took ?? [], scopa }
      s.at = (s.at + 1) % s.order.length
      if (end) {
        if (s.taker !== null) s.won[s.taker].push(...s.table)
        s.table = []
        s.count = countHand(s.won, s.scope, s.opts)
        s.count.total.forEach((n, i) => { s.score[i] += n })
        const best = Math.max(...s.score)
        s.winner = best >= s.opts.goal && s.score.filter((x) => x === best).length === 1 ? s.score.indexOf(best) : null
        s.phase = 'count'
      } else if (s.order.every((id) => !s.hands[id].length)) give(s)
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
      s.opts.goal = Math.max(...s.score) + 10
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
      phase: s.phase, round: s.round, opts: s.opts, order: s.order, teams: s.teams, score: s.score, table: s.table, deck: s.deck.length,
      mine: s.phase === 'play' && s.order.includes(pid) ? s.hands[pid] : null, left: Object.fromEntries(s.order.map((id) => [id, s.hands[id].length])),
      now: s.phase === 'play' ? s.order[s.at] : null, last: s.last, move: s.move, count: s.count, winner: s.winner, broken: !!s.broken, gone: !!s.gone, scope: s.scope,
    }
  },
  animate: (a, b) => (a.move !== b.move ? { ms: 650, key: 'moved', quiet: !b.last?.scopa } : null),
  render(v, c) {
    if (v.phase === 'over') {
      return `${v.broken ? '<section class="card center"><h2>Partita interrotta</h2><p>Un giocatore ha lasciato il tavolo.</p></section>' : podium(`Scopa! Vince con ${v.score[v.winner]} punti`, v.teams[v.winner], c)}
        ${teamScore(v, c)}${c.isHost ? `${v.gone ? '' : act('Continua per altri 10 punti', { t: 'extend' }, 'good')}${c.players.filter((p) => v.order.includes(p.id)).length < 2 ? '<p class="note">Per un’altra partita scegli i giocatori da «Cambia gioco».</p>' : act('Ricomincia da zero', { room: 1, t: 'start', game: 'scopa', opts: v.opts, players: v.order }, 'main')}` : ''}`
    }
    if (v.phase === 'count') {
      return `<section class="card conta"><h2>Fine della smazzata ${v.round}</h2><table><thead><tr><th></th>${v.teams.map((t) => `<th>${teamNames(t, c)}</th>`).join('')}</tr></thead><tbody>${v.count.rows.map(([n, raw, pts]) => `<tr><th>${n}</th>${pts.map((p, i) => `<td class="${p ? 'win' : ''}">${raw ? `<small>${raw[i] || '–'}</small> ` : ''}${p ? `+${p}` : raw ? '' : '–'}</td>`).join('')}</tr>`).join('')}<tr class="sum"><th>Totale</th>${v.count.total.map((n) => `<td>+${n}</td>`).join('')}</tr></tbody></table></section>
        ${c.isHost ? act(v.winner !== null ? 'Vedi chi ha vinto' : 'Prossima smazzata', { t: 'next' }, 'main big') : `<p class="wait">${c.who(c.hostId)} continua tra poco</p>`}${teamScore(v, c)}`
    }
    const myTurn = v.now === c.me
    const sel = v.mine?.includes(c.ui.sel) && !c.ui.hide ? c.ui.sel : null
    const can = sel === null ? [] : takes(sel, v.table, v.opts.ace)
    const l = v.last
    const news = l ? `<p class="mossa ${l.scopa ? 'super' : ''}">${l.scopa ? '<b>SCOPA!</b> ' : ''}${esc(c.name(l.id))} gioca ${theCard(l.card)}${l.took.length ? ` e prende ${l.took.map(theCard).join(', ')}` : ''}</p>` : ''
    const go = sel !== null && myTurn ? `<div class="scelte">${can.length ? can.map((t) => act(`<span>Prendi</span>${t.length > 6 ? `<b>tutto (${t.length} carte)</b>` : t.map((x) => card(x, 'mini')).join('')}`, { t: 'play', card: sel, take: t }, 'good')).join('') : act(`Lascia a terra ${theCard(sel)}`, { t: 'play', card: sel }, 'main')}</div>` : ''
    return `${cardSeats(v, c)}
      <section class="tavolo still"><div class="terra">${v.table.map((x) => card(x, `${can.length === 1 && can[0].includes(x) ? 'presa' : can.some((t) => t.includes(x)) ? 'forse' : ''} ${c.ui.moved && l?.card === x ? 'nuova' : ''}`)).join('') || '<p>Niente a terra</p>'}</div>${news}<p class="mazzo">${v.deck ? `${backs(v.deck)} ${v.deck} nel mazzo` : 'Ultime carte'}</p></section>
      ${hand(v, c, sel)}${go}${teamScore(v, c)}`
  },
}

