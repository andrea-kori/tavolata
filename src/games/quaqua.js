import { act, drawFrom, esc } from '../util.js'
import { QUESTIONS, TOPICS } from '../data/questions.js'
import { ICON } from '../art.js'
import { extender, geese, podium, ranking } from '../parts.js'

function nextCard(s, used) {
  const ids = QUESTIONS.map((_, i) => i).filter((i) => s.opts.topic === 'all' || QUESTIONS[i][4] === s.opts.topic)
  s.q = drawFrom(ids, used)
  s.phase = 'ask'
  s.double = false
}
export const fmt = (q) => new Intl.NumberFormat('it-IT', { useGrouping: q[2] === 'anno' ? false : 'always' }).format(q[1])
const ended = (s) => (s.opts.rounds && s.round >= s.opts.rounds) || (s.opts.limit && s.order.some((id) => s.score[id] >= s.opts.limit))

export default {
  id: 'quaqua', phones: 'uno', name: 'Quaquaraquà', tag: 'Alza il numero senza esagerare', color: 'yellow',
  min: 2, max: 20, onePhone: true,
  options: [
    { key: 'topic', label: 'Tipologia di domande', def: 'all', choices: [['all', 'Tutte'], ...Object.entries(TOPICS)] },
    { key: 'rounds', label: 'Quante domande', def: 10, choices: [[5, '5'], [10, '10'], [20, '20'], [30, '30'], [0, 'Infinite']] },
    { key: 'limit', label: 'Si perde a', def: 0, choices: [[0, 'Nessun limite'], [3, '3 oche'], [5, '5 oche'], [8, '8 oche']] },
    { key: 'back', label: '«Ci sarai tu!», vale doppio', def: false, choices: [[true, 'Sì'], [false, 'No']] },
  ],
  rules: (o) => `<p>Ogni domanda ha un <b>numero</b> come risposta. Si gioca <b>a voce</b>: non serve sapere la risposta, basta non esagerare. Alla fine <b>perde chi ha più oche</b>, tutti gli altri vincono.</p>
    <h4>Il giro</h4><ul><li>L'amministratore legge la domanda. Il primo dice un numero che secondo lui <b>non supera</b> la risposta esatta.</li><li>Nell'ordine del tavolo, ognuno dice un numero <b>più alto</b> del precedente oppure sfida chi ha appena parlato gridando «<b>Sei un quaquaraquà!</b>».</li><li>Non si può passare, ripetere lo stesso numero o scendere.</li><li>Il primo non può sfidare: non c'è ancora nessun numero.</li></ul>
    <h4>La sfida</h4><ul><li>L'amministratore tocca <b>Mostra risposta</b> e la carta si gira.</li><li>Numero detto <b>troppo alto</b>: perde chi l'ha detto.</li><li>Numero <b>uguale o più basso</b> della risposta: perde chi ha sfidato.</li><li>L'amministratore tocca il nome di chi ha perso: prende un'oca e arriva la domanda dopo.</li><li>Chi ha sfidato inizia la domanda successiva.</li></ul>
    <h4>«Ma quaquaraquà ci sarai tu!» ${o.back ? '(attiva)' : '(spenta)'}</h4>${o.back ? '<ul><li>Chi viene sfidato può rispondere così, prima di girare la carta.</li><li>Lo sfidante può <b>ritirarsi</b> e dire un numero più alto.</li><li>Se invece <b>insiste</b>, l’amministratore tocca «Vale doppio» e chi perde prende due oche.</li></ul>' : '<p>La sfida si risolve subito e vale un’oca.</p>'}
    <h4>Scenata</h4><ul><li>Se credi che l'ultimo numero sia <b>proprio la risposta esatta</b>, fai una scenata, più teatrale possibile.</li><li>Se hai ragione, l'amministratore tocca «Nessuno». Altrimenti l'oca è tua.</li></ul>
    <h4>Fine della partita</h4><ul><li>${o.rounds ? `Dopo ${o.rounds} domande` : 'Quando decidete voi'}${o.limit ? `, oppure appena qualcuno arriva a ${o.limit} oche` : ''}.</li><li>In qualsiasi momento, anche alla fine, si possono aggiungere domande: i punti restano.</li><li>A pari oche si perde insieme.</li></ul>
    <h4>Casi particolari</h4><ul><li><b>Qualcuno sa già la risposta</b>: si cambia domanda.</li><li><b>Risposte con la virgola</b>: sono arrotondate al numero intero più vicino. Se la domanda dice «senza decimali» o «interi», la parte dopo la virgola si toglie.</li><li><b>Due sfidano insieme</b>: vale chi è di turno.</li><li><b>Oca data alla persona sbagliata</b>: tocca «Annulla» e si torna alla risposta.</li><li><b>Un telefono solo</b>: basta aggiungere gli altri per nome.</li></ul>`,
  hostOnly: ['show', 'lose', 'skip', 'undo', 'double', 'extend'],
  init(ids, opts, { used }) {
    const s = { order: ids, opts, round: 1, score: Object.fromEntries(ids.map((id) => [id, 0])), last: null, undo: null }
    nextCard(s, used)
    return s
  },
  actions: {
    show(s) { if (s.phase === 'ask') { s.phase = 'answer'; s.undo = null } },
    double(s) { if (s.phase === 'answer' && s.opts.back) s.double = !s.double },
    lose(s, a, { used }) {
      if (s.phase !== 'answer' || (a.id && !s.order.includes(a.id))) return
      s.undo = null
      s.undo = JSON.stringify(s)
      const pts = s.double ? 2 : 1
      if (a.id) s.score[a.id] += pts
      s.last = { id: a.id ?? null, pts }
      if (ended(s)) { s.phase = 'over'; return }
      s.round++
      nextCard(s, used)
    },
    undo(s) { if (s.undo) Object.assign(s, JSON.parse(s.undo), { opts: s.opts }) } /* le domande aggiunte restano */,
    skip(s, a, { used }) { if (s.phase === 'ask') nextCard(s, used) },
    extend(s, a, { used }) {
      if (s.order.length < 2) return
      s.opts.rounds = a.n === 0 ? 0 : Math.max(s.opts.rounds, s.round) + 10
      if (s.phase !== 'over') return
      if (s.order.some((id) => s.score[id] >= s.opts.limit)) s.opts.limit = 0
      s.undo = null
      s.round++
      nextCard(s, used)
    },
  },
  leave(s, pid) {
    if (!s.order.includes(pid)) return
    s.order = s.order.filter((id) => id !== pid)
    s.undo = null
    if (s.last?.id === pid) s.last = null
    if (s.order.length < 2) s.phase = 'over'
  },
  view(s) {
    const q = QUESTIONS[s.q]
    return {
      phase: s.phase, round: s.round, opts: s.opts, order: s.order, score: s.score, double: s.double,
      last: s.last, canUndo: !!s.undo, topic: q[4], text: q[0], unit: q[2] === 'anno' ? '' : q[2],
      answer: s.phase === 'answer' ? { n: fmt(q), why: q[3] } : null,
    }
  },
  animate: (a, b) => (a.phase === 'ask' && b.phase === 'answer' ? { ms: 950, key: 'turning' } : null),
  render(v, c) {
    const board = `<section class="panel"><h3>Classifica</h3>${ranking(v.order, v.score, c)}</section>`
    const undo = c.isHost && v.canUndo ? act('Annulla', { t: 'undo' }, 'tiny') : ''
    if (v.phase === 'over') {
      const max = Math.max(0, ...v.order.map((id) => v.score[id]))
      const losers = v.order.filter((id) => v.score[id] === max)
      return `${podium(max ? (losers.length > 1 ? 'I quaquaraquà della serata' : 'Il quaquaraquà della serata') : 'Nessuna oca', max ? losers : [], c, 'goose')}
        ${v.order.length < 2 ? '<p class="note">Per continuare servono almeno 2 giocatori.</p>' : c.isHost ? `<section class="panel"><h3>Continua a giocare</h3><p class="fine">Le oche restano dove sono.</p>${extender('domande')}</section>${act('Ricomincia da zero', { room: 1, t: 'start', game: 'quaqua', opts: v.opts })}` : ''}${board}${undo}`
    }
    const last = v.last ? `<div class="flash"><span>${v.last.id ? `${c.who(v.last.id)} ${v.last.pts === 2 ? 'prende 2 oche' : 'prende un’oca'}` : 'Nessuna oca, bella scenata!'}</span>${undo}</div>` : ''
    const top = `<header><i>${ICON[v.topic]}</i><b>${esc(TOPICS[v.topic])}</b><span>${v.round}${v.opts.rounds ? ` di ${v.opts.rounds}` : ''}</span></header>`
    const front = `<div class="face front">${top}<h2>${esc(v.text)}</h2><div class="mark">${ICON[v.topic]}</div><footer>${v.unit ? `Risposta in <b>${esc(v.unit)}</b>` : 'La risposta è un numero'}</footer></div>`
    const card = `<section class="flip t-${v.topic} ${v.answer ? 'turned' : ''} ${c.ui.turning ? 'turning' : ''}">${front}
      ${v.answer ? `<div class="face rear">${top}<p class="ask">${esc(v.text)}</p><strong class="${v.answer.n.length > 8 ? 'long' : ''}">${v.answer.n}</strong><em>${esc(v.unit)}</em><p class="why">${esc(v.answer.why)}</p></div>` : ''}</section>`
    if (v.phase === 'ask') {
      return `${last}${card}
        ${c.isHost ? `${act('Mostra risposta', { t: 'show' }, 'main big')}<div class="pair">${act('Cambia domanda', { t: 'skip' }, 'tiny')}</div>` : '<p class="wait">Si gioca a voce. La risposta arriva tra poco.</p>'}
        ${board}${c.isHost ? `<details class="panel"><summary>Aggiungi domande${v.opts.rounds ? '' : ' (ora sono infinite)'}</summary>${extender('domande')}</details>` : ''}`
    }
    return `${card}${c.isHost ? `<section class="panel pop"><h3>Chi ha perso?</h3>
      ${v.opts.back ? act(v.double ? 'Vale doppio: attivo' : 'Vale doppio', { t: 'double' }, `tiny ${v.double ? 'good' : ''}`, `aria-pressed="${v.double}"`) : ''}
      <div class="grid">${v.order.map((id) => act(`${c.who(id)}<small>${geese(v.score[id])}</small>`, { t: 'lose', id }, 'player')).join('')}</div>
      ${act('Nessuno', { t: 'lose' }, 'quiet')}</section>` : `<p class="wait">${c.who(c.hostId)} sta segnando chi ha perso</p>`}${c.isHost ? '' : board}`
  },
}
