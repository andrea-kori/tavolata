import { act, esc, local, randInt } from '../util.js'

const alive = (s) => s.order.filter((id) => s.count[id] > 0)
const nextAlive = (s, id) => {
  const i = s.order.indexOf(id)
  for (let k = 1; k <= s.order.length; k++) {
    const c = s.order[(i + k) % s.order.length]
    if (s.count[c] > 0) return c
  }
  return null
}
function newRound(s, starter, palifico = false) {
  s.round++
  s.starter = starter
  s.palifico = palifico
  s.phase = 'roll'
  s.rolled = {}
  s.dice = {}
  for (const id of alive(s)) {
    s.dice[id] = Array.from({ length: s.count[id] }, () => randInt(6) + 1).sort()
  }
}
const checkRolled = (s) => { if (s.phase === 'roll' && alive(s).every((id) => s.rolled[id])) s.phase = 'bid' }
function finish(s) {
  const left = alive(s)
  if (left.length > 1) return false
  s.phase = 'over'
  s.winner = left[0] ?? null
  return true
}
const remember = (s) => { s.undo = null; s.undo = JSON.stringify(s) }

export function tally(dice, palifico) {
  const all = Object.values(dice).flat()
  const wild = palifico ? 0 : all.filter((d) => d === 1).length
  return [1, 2, 3, 4, 5, 6].map((f) => {
    const own = all.filter((d) => d === f).length
    return { face: f, own, total: f === 1 ? own : own + wild }
  })
}

const PIPS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] }
export const die = (n, cls = '', jolly = true) => n === 1 && jolly
  ? `<span class="die jolly ${cls}" role="img" aria-label="1, jolly"><svg viewBox="0 0 24 24"><path d="M12 1.8l3 6.7 7.3.8-5.5 4.9 1.5 7.2L12 17.7l-6.3 3.7 1.5-7.2-5.5-4.9L9 8.5z"/></svg></span>`
  : `<span class="die ${cls}" role="img" aria-label="${n}">${PIPS[n].map((p) => `<i style="grid-area:${Math.ceil(p / 3)}/${(p - 1) % 3 + 1}"></i>`).join('')}</span>`

export default {
  id: 'perudo', name: 'Perudo', tag: 'Dadi nascosti, rilanci e bugie', color: 'red',
  min: 2, max: 10,
  options: [
    { key: 'dice', label: 'Dadi a testa', def: 5, choices: [2, 3, 4, 5, 6, 7, 8].map((n) => [n, String(n)]) },
    { key: 'jolly', label: 'Gli 1 sono jolly', def: true, choices: [[true, 'Sì'], [false, 'No']] },
    { key: 'palifico', label: 'Giro palifico', def: true, choices: [[true, 'Sì'], [false, 'No']] },
    { key: 'calza', label: 'Calza', def: true, choices: [[true, 'Sì'], [false, 'No']] },
    { key: 'loss', label: 'Chi sbaglia perde', def: 'one', choices: [['one', '1 dado'], ['diff', 'La differenza']] },
  ],
  rules: (o) => `<p>Ognuno ha <b>${o.dice} dadi</b> (il gioco classico ne prevede 5). Li lancia sul proprio telefono e li vede solo lui. Si gioca <b>a voce</b> e vince l'ultimo che ha ancora dadi.</p>
    <h4>Il giro</h4><ul><li>Chi inizia dichiara quanti dadi di un certo valore ci sono <b>su tutto il tavolo</b>, contando i dadi di tutti: per esempio «quattro 5».</li>
    <li>Si prosegue nell'ordine del tavolo. Ognuno deve <b>rilanciare</b> oppure dire «<b>Dubito!</b>». Non si può passare.</li>
    <li>La prima volta inizia un giocatore a caso. Poi inizia chi ha perso il dado o, se è stato eliminato, il successivo.</li></ul>
    <h4>Come si rilancia</h4><ul><li><b>Più dadi</b>, di qualsiasi valore: da «quattro 5» a «cinque 2».</li><li><b>Stessa quantità, valore più alto</b>: da «quattro 5» a «quattro 6».</li><li>Non si può abbassare la quantità${o.jolly ? ', tranne quando si passa ai jolly' : ''}.</li></ul>
    <h4>Jolly ${o.jolly ? '(attivi)' : '(spenti)'}</h4>${o.jolly ? `<ul><li>Gli 1, segnati con la stella, valgono come qualsiasi numero: «quattro 5» conta i 5 e gli 1.</li><li><b>Passare ai jolly</b>: si dimezza la quantità arrotondando per eccesso. Da «cinque 4» si può dire «tre jolly».</li><li><b>Tornare ai numeri</b>: si raddoppia e si aggiunge uno. Da «tre jolly» serve almeno «sette» di un numero.</li><li>Da jolly a jolly basta aumentare di uno.</li><li>Non si apre il giro dichiarando jolly, tranne nel giro palifico.</li></ul>` : '<p>L’1 è un numero come gli altri, il più basso.</p>'}
    <h4>Dubito</h4><ul><li>Si può dubitare solo dell'ultima dichiarazione, e tocca a chi è di turno.</li><li>L'amministratore scopre i dadi e l'app conta i totali${o.jolly ? ', jolly compresi' : ''}.</li><li>Se i dadi sono <b>almeno</b> quanti dichiarati, sbaglia chi ha dubitato. Se sono <b>meno</b>, sbaglia chi ha dichiarato.</li>
    <li>${o.loss === 'diff' ? 'Chi sbaglia perde <b>tanti dadi quanta è la differenza</b> tra la dichiarazione e il totale reale. Se il numero era esatto, chi ha dubitato ne perde uno.' : 'Chi sbaglia perde <b>un dado</b>.'}</li></ul>
    <h4>Calza ${o.calza ? '(attiva)' : '(spenta)'}</h4>${o.calza ? `<ul><li>Chi pensa che l'ultima dichiarazione sia <b>esatta</b> dice «Calza!». Può farlo chiunque, anche fuori turno, tranne chi ha dichiarato.</li><li>Se è esatta recupera un dado, senza mai superare ${o.dice}. Se non lo è, ne perde uno.</li><li>In entrambi i casi inizia lui il giro dopo. Se lo dicono in due, vale chi viene prima nell'ordine di gioco.</li></ul>` : '<p>Si può solo rilanciare o dubitare.</p>'}
    <h4>Palifico ${o.palifico ? '(attivo)' : '(spento)'}</h4>${o.palifico ? `<ul><li>Quando qualcuno resta <b>per la prima volta</b> con un solo dado, il giro dopo è palifico e lo inizia lui. L'app lo segnala da sola.</li>${o.jolly ? '<li>In quel giro i jolly non valgono: gli 1 contano solo come 1.</li>' : ''}<li>Il valore scelto da chi apre non si cambia più: si può aumentare solo la quantità.</li><li>Vale per un giro solo. Quando restano due giocatori non si applica.</li></ul>` : '<p>Restare con un solo dado non cambia nulla.</p>'}
    <h4>Casi particolari</h4><ul><li><b>Zero dadi</b>: sei eliminato, ma puoi continuare a guardare.</li><li><b>Dado assegnato per errore</b>: l'amministratore può annullare finché nessuno ha rilanciato i dadi.</li><li><b>Dichiarazione non valida</b>: si corregge subito a voce. Se i dadi sono già scoperti, scegliete «Nessuno, si rilancia».</li><li><b>Qualcuno esce</b>: l'amministratore lo rimuove e i suoi dadi spariscono dal tavolo.</li><li><b>Telefono spento o ricaricato</b>: rientrando con lo stesso telefono si ritrovano i propri dadi.</li></ul>`,
  hostOnly: ['rollAll', 'reveal', 'lose', 'gain', 'none', 'undo'],

  init(ids, opts) {
    const s = { order: ids, opts, count: {}, hadPalifico: {}, round: 0, winner: null, last: null, undo: null }
    ids.forEach((id) => { s.count[id] = opts.dice })
    newRound(s, ids[randInt(ids.length)])
    return s
  },
  actions: {
    roll(s, a, { pid }) {
      if (s.phase !== 'roll' || !(s.count[pid] > 0)) return
      s.rolled[pid] = true
      s.undo = null
      checkRolled(s)
    },
    rollAll(s) {
      if (s.phase !== 'roll') return
      alive(s).forEach((id) => { s.rolled[id] = true })
      s.undo = null
      checkRolled(s)
    },
    reveal(s) { if (s.phase === 'bid') s.phase = 'reveal' },
    lose(s, a) {
      if (s.phase !== 'reveal' || !(s.count[a.id] > 0)) return
      remember(s)
      const most = s.opts.loss === 'diff' ? s.count[a.id] : 1
      const lost = Math.min(most, Math.max(1, Math.trunc(Number(a.n)) || 1))
      s.count[a.id] -= lost
      s.last = { t: 'lose', id: a.id, n: lost }
      if (finish(s)) return
      const pal = s.opts.palifico && s.count[a.id] === 1 && !s.hadPalifico[a.id] && alive(s).length > 2
      if (s.count[a.id] === 1) s.hadPalifico[a.id] = true
      newRound(s, s.count[a.id] > 0 ? a.id : nextAlive(s, a.id), pal)
    },
    gain(s, a) {
      if (s.phase !== 'reveal' || !s.opts.calza || !(s.count[a.id] > 0)) return
      remember(s)
      s.count[a.id] = Math.min(s.opts.dice, s.count[a.id] + 1)
      s.last = { t: 'gain', id: a.id }
      newRound(s, a.id)
    },
    none(s) {
      if (s.phase !== 'reveal') return
      remember(s)
      s.last = null
      newRound(s, s.starter, s.palifico)
    },
    undo(s) {
      if (!s.undo) return
      const old = JSON.parse(s.undo)
      for (const k of Object.keys(s)) delete s[k]
      Object.assign(s, old)
    },
  },
  leave(s, pid) {
    if (!s.order.includes(pid) || s.phase === 'over') return
    s.undo = null
    s.last = null
    s.count[pid] = 0
    delete s.dice[pid]
    if (finish(s)) return
    if (s.starter === pid) s.starter = nextAlive(s, pid)
    checkRolled(s)
  },
  view(s, pid) {
    const open = s.phase === 'reveal' || (s.phase === 'over' && Object.keys(s.dice).length > 0)
    return {
      phase: s.phase, round: s.round, starter: s.starter, palifico: s.palifico, order: s.order,
      count: s.count, rolled: s.rolled, last: s.last, winner: s.winner, opts: s.opts,
      total: alive(s).reduce((n, id) => n + s.count[id], 0),
      mine: s.rolled[pid] ? s.dice[pid] ?? null : null,
      all: open ? s.dice : null,
      tally: open ? tally(s.dice, s.palifico || !s.opts.jolly) : null,
      canUndo: !!s.undo,
    }
  },

  animate: (a, b) => (!a.mine && b.mine ? { ms: 700, key: 'anim' } : null),
  render(v, c) {
    const n = (id) => esc(c.name(id))
    const inGame = v.count[c.me] > 0
    const info = v.last ? `<p class="note">${v.last.t === 'lose' ? `${n(v.last.id)} ha perso ${v.last.n === 1 ? 'un dado' : `${v.last.n} dadi`}` : `${n(v.last.id)} ha fatto calza: dado recuperato`}</p>` : ''
    const undo = c.isHost && v.canUndo ? act('Annulla ultima assegnazione', { t: 'undo' }, 'quiet') : ''
    const pal = v.palifico ? `<p class="banner">Giro palifico: ${v.opts.jolly ? 'i jolly non valgono e ' : ''}il valore non si cambia</p>` : ''
    const table = `<ul class="seats">${v.order.map((id) => `<li class="${v.count[id] ? '' : 'out'} ${id === v.starter && v.phase !== 'over' ? 'turn' : ''}">
      <span>${n(id)}${v.phase === 'roll' && v.rolled[id] ? ' <em>pronto</em>' : ''}</span>
      <span class="stock" aria-label="${v.count[id]} dadi">${v.count[id] ? '<i></i>'.repeat(v.count[id]) : 'fuori'}</span></li>`).join('')}</ul>`

    if (v.phase === 'over') {
      return `<section class="card center"><p class="kicker">Partita finita</p><h2 class="huge">${v.winner ? `Vince ${n(v.winner)}` : 'Nessun vincitore'}</h2></section>${table}${undo}
        ${c.isHost ? act('Nuova partita', { room: 1, t: 'start', game: 'perudo', opts: v.opts }, 'main') : ''}`
    }
    if (v.phase === 'reveal') {
      const f = c.ui.face
      return `${pal}<section class="card"><p class="kicker">Dadi scoperti: tocca un valore</p>
        <div class="tally">${v.tally.map((t) => `<button data-ui="${esc(JSON.stringify({ face: f === t.face ? null : t.face }))}" class="${f === t.face ? 'on' : ''}" aria-pressed="${f === t.face}">${die(t.face, 'small', v.opts.jolly)}<b>${t.total}</b></button>`).join('')}</div>
        ${v.palifico || !v.opts.jolly ? '' : '<p class="fine">I totali da 2 a 6 comprendono i jolly.</p>'}
        <ul class="hands">${v.order.filter((id) => v.all[id]).map((id) => `<li><span>${n(id)}</span><div>${v.all[id].map((d) => die(d, `small ${f && d !== f && !(d === 1 && !v.palifico && v.opts.jolly) ? 'dim' : ''}`, v.opts.jolly)).join('')}</div></li>`).join('')}</ul></section>
        ${c.isHost ? `<section class="admin">${v.opts.loss === 'diff' ? `<h3>Quanti dadi si perdono?</h3><div class="seg">${Array.from({ length: v.opts.dice }, (_, i) => `<button data-ui="${esc(JSON.stringify({ lossN: i + 1 }))}" aria-pressed="${(c.ui.lossN ?? 1) === i + 1}">${i + 1}</button>`).join('')}</div>` : ''}<h3>${v.opts.loss === 'diff' ? 'Chi li perde?' : 'Chi perde un dado?'}</h3><div class="grid">${v.order.filter((id) => v.count[id]).map((id) => act(n(id), { t: 'lose', id, n: v.opts.loss === 'diff' ? c.ui.lossN ?? 1 : 1 })).join('')}</div>
          ${v.opts.calza ? `<details><summary>Calza riuscita: chi recupera un dado?</summary><div class="grid">${v.order.filter((id) => v.count[id]).map((id) => act(n(id), { t: 'gain', id }, 'good')).join('')}</div></details>` : ''}
          ${act('Nessuno, si rilancia', { t: 'none' }, 'quiet')}</section>` : `<p class="wait">${esc(c.name(c.hostId))} sta assegnando il dado</p>`}`
    }
    let hand
    if (!inGame) hand = '<section class="card center"><h2>Stai guardando</h2><p>Non hai dadi in questa partita.</p></section>'
    else if (!v.mine) hand = `<section class="card center"><div class="dice">${Array(v.count[c.me]).fill('<span class="die blank"></span>').join('')}</div>${act('Lancia i dadi', { t: 'roll' }, 'main big')}</section>`
    else hand = `<section class="card center"><p class="kicker">I tuoi dadi</p>
      <div class="dice ${c.ui.anim ? 'rolling' : ''}">${v.mine.map((d) => (c.ui.hide ? '<span class="die blank"></span>' : die(d, '', v.opts.jolly))).join('')}</div>
      ${local(c.ui.hide ? 'Mostra i dadi' : 'Copri i dadi', { hide: !c.ui.hide }, 'quiet')}</section>`
    const missing = v.order.filter((id) => v.count[id] && !v.rolled[id])
    return `${pal}${info}${hand}
      <p class="status">${v.phase === 'roll' ? `Mancano ${missing.length} ${missing.length === 1 ? 'lancio' : 'lanci'}` : `Inizia <b>${n(v.starter)}</b>. Sul tavolo ci sono <b>${v.total} dadi</b>`}</p>
      ${table}
      ${c.isHost ? `<section class="admin">${v.phase === 'bid' ? act('Dubito! Scopri i dadi', { t: 'reveal' }, 'main', `data-confirm="Scoprire i dadi di tutti?"`) : act('Lancia per chi manca', { t: 'rollAll' }, 'quiet')}${undo}</section>` : ''}`
  },
}
