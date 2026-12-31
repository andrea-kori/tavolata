import { act, draw, esc, randInt } from '../util.js'
import { QUESTIONS } from '../data/questions.js'

const after = (s, id, d = 1) => s.order[(s.order.indexOf(id) + d + s.order.length) % s.order.length]
function nextCard(s, used) {
  s.q = draw(QUESTIONS.length, used)
  s.phase = 'ask'
  s.challenger = null
  s.double = false
  s.worth = s.opts.values === 'mix' ? randInt(3) + 1 : 1
}
const geese = (n) => `${n} ${n === 1 ? 'oca' : 'oche'}`
export const fmt = (q) => new Intl.NumberFormat('it-IT', { useGrouping: q[2] === 'anno' ? false : 'always' }).format(q[1])

export default {
  id: 'quaqua', name: 'Quaquaraquà', tag: 'Alza il numero senza esagerare', color: 'yellow',
  min: 2, max: 20, onePhone: true,
  options: [
    { key: 'rounds', label: 'Domande', def: 10, choices: [[5, '5'], [10, '10'], [15, '15'], [20, '20']] },
    { key: 'limit', label: 'Si perde a', def: 0, choices: [[0, 'Nessuna soglia'], [3, '3 oche'], [5, '5 oche'], [8, '8 oche']] },
    { key: 'values', label: 'Valore delle carte', def: 'one', choices: [['one', 'Tutte 1 oca'], ['mix', 'Da 1 a 3 oche']] },
    { key: 'back', label: '«Ci sarai tu!»', def: true, choices: [[true, 'Sì'], [false, 'No']] },
    { key: 'scene', label: 'Scenata', def: true, choices: [[true, 'Sì'], [false, 'No']] },
    { key: 'twice', label: 'Carte Raddoppio', def: false, choices: [[true, 'Sì'], [false, 'No']] },
  ],
  rules: (o) => `<p>Ogni domanda ha un <b>numero</b> come risposta. Si gioca <b>a voce</b>: non serve sapere la risposta, basta non esagerare. Alla fine <b>perde chi ha più oche</b>, tutti gli altri vincono.</p>
    <h4>Il giro</h4><ul><li>Il primo dice un numero che secondo lui <b>non supera</b> la risposta esatta.</li><li>Nell'ordine del tavolo, ognuno dice un numero <b>più alto</b> del precedente oppure sfida chi ha appena parlato gridando «<b>Sei un quaquaraquà!</b>».</li><li>Non si può passare, ripetere lo stesso numero o scendere.</li><li>Il primo della domanda non può sfidare: non c'è ancora nessun numero.</li></ul>
    <h4>La sfida</h4><ul><li>Si gira la carta. Numero <b>troppo alto</b>: la carta va a chi l'ha detto.</li><li>Numero <b>uguale o più basso</b> della risposta: la carta va a chi ha sfidato.</li><li>Chi ha sfidato inizia la domanda successiva.</li><li>${o.values === 'mix' ? 'Ogni carta vale da 1 a 3 oche, scritte sulla domanda.' : 'Ogni carta vale un’oca.'}</li></ul>
    <h4>«Ma quaquaraquà ci sarai tu!» ${o.back ? '(attiva)' : '(spenta)'}</h4>${o.back ? '<ul><li>Chi viene sfidato può rispondere così, prima di girare la carta.</li><li>Lo sfidante può <b>ritirarsi</b>: la sfida si annulla e lui deve dire un numero più alto.</li><li>Se invece <b>insiste</b>, si gira la carta e chi sbaglia prende il doppio delle oche.</li></ul>' : '<p>La sfida si risolve subito.</p>'}
    <h4>Scenata ${o.scene ? '(attiva)' : '(spenta)'}</h4>${o.scene ? '<ul><li>Se credi che l’ultimo numero sia <b>proprio la risposta esatta</b>, fai una scenata, più teatrale possibile, e si gira la carta.</li><li>Se è esatto, nessuno prende la carta. Altrimenti la prendi tu.</li></ul>' : '<p>Si può solo alzare o sfidare.</p>'}
    <h4>Raddoppio ${o.twice ? '(attivo)' : '(spento)'}</h4>${o.twice ? '<ul><li>Chi dice un numero <b>almeno doppio</b> del precedente riceve una carta Raddoppio, che l’amministratore segna sul suo nome.</li><li>Ogni Raddoppio toglie un’oca alla fine della partita, senza scendere sotto zero.</li></ul>' : '<p>Alzare di molto non dà premi.</p>'}
    <h4>Fine della partita</h4><ul><li>Dopo ${o.rounds} domande${o.limit ? `, oppure appena qualcuno arriva a ${o.limit} oche` : ''}.</li><li>A pari oche si perde insieme.</li></ul>
    <h4>Casi particolari</h4><ul><li><b>Qualcuno sa già la risposta</b>: l'amministratore cambia domanda.</li><li><b>Due sfidano insieme</b>: vale chi è di turno.</li><li><b>Sfida per sbaglio</b>: si può annullare finché la carta non è girata.</li><li><b>Un telefono solo</b>: basta aggiungere gli altri per nome.</li></ul>`,
  hostOnly: ['cancel', 'double', 'flip', 'give', 'skip', 'twice'],
  init(ids, opts, { used }) {
    const s = { order: ids, opts, round: 1, score: {}, bonus: {}, last: null, starter: ids[randInt(ids.length)] }
    ids.forEach((id) => { s.score[id] = 0 })
    nextCard(s, used)
    return s
  },
  actions: {
    challenge(s, a, { pid, isHost }) {
      const who = isHost && a.id ? a.id : pid
      if (s.phase !== 'ask' || !s.order.includes(who)) return
      s.challenger = who
      s.phase = 'challenge'
    },
    cancel(s) { if (s.phase === 'challenge') { s.phase = 'ask'; s.challenger = null; s.double = false } },
    twice(s, a) { if (s.opts.twice && s.phase === 'ask' && s.order.includes(a.id)) s.bonus[a.id] = (s.bonus[a.id] ?? 0) + 1 },
    double(s) { if (s.phase === 'challenge' && s.opts.back) s.double = !s.double },
    flip(s) { if (s.phase === 'challenge') s.phase = 'reveal' },
    give(s, a, { used }) {
      if (s.phase !== 'reveal') return
      if (a.id && !s.order.includes(a.id)) return
      const pts = s.worth * (s.double ? 2 : 1)
      if (a.id) s.score[a.id] += pts
      s.last = { id: a.id ?? null, pts }
      s.starter = s.challenger
      if (s.round >= s.opts.rounds || (s.opts.limit && s.order.some((id) => s.score[id] >= s.opts.limit))) { s.phase = 'over'; return }
      s.round++
      nextCard(s, used)
    },
    skip(s, a, { used }) { if (s.phase === 'ask') nextCard(s, used) },
  },
  leave(s, pid) {
    if (!s.order.includes(pid)) return
    const next = after(s, pid)
    if (s.starter === pid) s.starter = next
    if (s.challenger === pid) {
      if (s.phase === 'challenge') { s.phase = 'ask'; s.challenger = null } else s.challenger = next
    }
    s.order = s.order.filter((id) => id !== pid)
    if (s.order.length < 2) s.phase = 'over'
  },
  view(s) {
    const q = QUESTIONS[s.q]
    const over = s.phase === 'over'
    const score = Object.fromEntries(s.order.map((id) => [id, over ? Math.max(0, s.score[id] - (s.bonus[id] ?? 0)) : s.score[id]]))
    return {
      phase: s.phase, round: s.round, rounds: s.opts.rounds, opts: s.opts, order: s.order, score, bonus: s.bonus, worth: s.worth,
      starter: s.starter, challenger: s.challenger, target: s.challenger && after(s, s.challenger, -1),
      double: s.double, last: s.last, text: q[0], unit: q[2] === 'anno' ? '' : q[2],
      answer: s.phase === 'reveal' ? { n: fmt(q), why: q[3] } : null,
    }
  },
  render(v, c) {
    const n = (id) => esc(c.name(id))
    const scores = `<ul class="seats">${[...v.order].sort((a, b) => v.score[a] - v.score[b]).map((id) => `<li><span>${n(id)}</span><b>${geese(v.score[id])}${v.bonus[id] && v.phase !== 'over' ? `, ${v.bonus[id]} raddoppio` : ''}</b></li>`).join('')}</ul>`
    if (v.phase === 'over') {
      const max = Math.max(...v.order.map((id) => v.score[id]))
      const losers = v.order.filter((id) => v.score[id] === max)
      return `<section class="card center"><p class="kicker">Partita finita</p><h2 class="huge">${max ? losers.map(n).join(' e ') : 'Nessuno'}</h2><p>${max ? (losers.length > 1 ? 'sono i quaquaraquà della serata' : 'è il quaquaraquà della serata') : 'ha preso oche'}</p></section>${scores}
        ${c.isHost ? act('Nuova partita', { room: 1, t: 'start', game: 'quaqua', opts: v.opts }, 'main') : ''}`
    }
    const card = `<section class="card question"><p class="kicker">Domanda ${v.round} di ${v.rounds}${v.opts.values === 'mix' ? `<span>Vale ${geese(v.worth)}</span>` : ''}</p><h2>${esc(v.text)}</h2>
      ${v.answer ? `<div class="answer"><strong>${v.answer.n}</strong> <span>${esc(v.unit)}</span><p>${esc(v.answer.why)}</p></div>` : v.unit ? `<p class="unit">Risposta in: ${esc(v.unit)}</p>` : ''}</section>`
    if (v.phase === 'ask') {
      const last = v.last ? `<p class="note">${v.last.id ? `${n(v.last.id)} ha preso ${geese(v.last.pts)}` : 'Risposta esatta: nessuno ha preso la carta'}</p>` : ''
      return `${last}${card}<p class="status">Inizia <b>${n(v.starter)}</b></p>
        ${c.isHost ? `<section class="admin"><h3>Chi grida «Quaquaraquà!»?</h3><div class="grid">${v.order.map((id) => act(n(id), { t: 'challenge', id })).join('')}</div>${v.opts.twice ? `<details><summary>Segna un Raddoppio</summary><div class="grid">${v.order.map((id) => act(n(id), { t: 'twice', id }, 'good')).join('')}</div></details>` : ''}${act('Cambia domanda', { t: 'skip' }, 'quiet')}</section>`
        : v.order.includes(c.me) ? act('Sei un quaquaraquà!', { t: 'challenge' }, 'main big') : ''}${scores}`
    }
    const duel = `<p class="banner"><b>${n(v.challenger)}</b> dubita di <b>${n(v.target)}</b>${v.double ? ': vale doppio' : ''}</p>`
    if (v.phase === 'challenge') {
      return `${duel}${card}${c.isHost ? `<section class="admin">${act('Gira la carta', { t: 'flip' }, 'main big')}${v.opts.back ? act(v.double ? 'Togli il doppio' : '«Ci sarai tu!»: vale doppio', { t: 'double' }) : ''}${act('Annulla la sfida', { t: 'cancel' }, 'quiet')}</section>` : '<p class="wait">Tra poco si gira la carta</p>'}`
    }
    return `${duel}${card}${c.isHost ? `<section class="admin"><h3>Il numero detto da ${n(v.target)} era…</h3>
      ${act(`Troppo alto: carta a ${n(v.target)}`, { t: 'give', id: v.target })}
      ${act(`Uguale o più basso: carta a ${n(v.challenger)}`, { t: 'give', id: v.challenger })}
      ${v.opts.scene ? act('Scenata: numero esatto, nessuna carta', { t: 'give' }, 'quiet') : ''}</section>` : `<p class="wait">${n(c.hostId)} sta assegnando la carta</p>`}`
  },
}
