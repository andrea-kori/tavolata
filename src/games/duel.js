import { act, esc } from '../util.js'
import { leaders, podium } from '../parts.js'

/** Sfide a due sullo stesso schermo o su due telefoni. Se si è in tanti si gioca a rotazione. */
export function duelGame({ size, place, winLine, board, extra = [], ruleText, ...info }) {
  function begin(s) {
    Object.assign(s, { phase: 'play', board: Array(size).fill(null), moves: [], line: null, won: null, undo: null, turnOf: s.starter })
  }
  function rotate(s) {
    if (!s.queue.length) { s.starter = 1 - s.starter; return }
    // In pareggio lascia il posto chi era al tavolo da più tempo.
    const loser = s.won === null ? 0 : 1 - s.won
    if (s.opts.stay) { s.queue.push(s.cur[loser]); s.cur = [s.cur[1 - loser], s.queue.shift()] }
    else { s.queue.push(s.cur[loser], s.cur[1 - loser]); s.cur = [s.queue.shift(), s.queue.shift()] }
    s.starter = 1
  }
  return {
    ...info, phones: 'uno', min: 2, max: 20, onePhone: true,
    options: [
      ...extra,
      { key: 'goal', label: 'Si vince a', def: 3, choices: [[1, '1 vittoria'], [3, '3 vittorie'], [5, '5 vittorie'], [0, 'Senza limite']] },
      { key: 'stay', label: 'Se siete più di due', def: true, choices: [[true, 'Chi vince resta'], [false, 'Si cambiano tutti e due']] },
    ],
    rules: (o) => `${ruleText(o)}
      <h4>Un telefono o due</h4><ul><li><b>Con un telefono</b>: aggiungi l’altro giocatore per nome e tenete il telefono in mezzo, toccando a turno.</li><li><b>Con due telefoni</b>: ognuno gioca dal suo e può muovere solo quando tocca a lui.</li></ul>
      <h4>Se siete più di due</h4><ul><li>${o.stay ? 'Chi vince resta al tavolo, chi perde lascia il posto al prossimo.' : 'Dopo ogni partita entrano i due che aspettano da più tempo.'}</li><li>Gli altri guardano la sfida sul proprio telefono.</li></ul>
      <h4>Chi vince</h4><p>${o.goal ? `Vince chi arriva per primo a ${o.goal === 1 ? 'una vittoria' : `${o.goal} vittorie`}. Poi si può continuare senza limite.` : 'Si gioca finché volete: la classifica resta sempre in vista.'}</p>
      <h4>Casi particolari</h4><ul><li><b>Pareggio</b>: nessun punto.${o.stay ? ' Se c’è chi aspetta, lascia il posto chi era al tavolo da più tempo.' : ''}</li><li><b>Chi inizia</b>: in due ci si alterna; con la rotazione inizia chi è appena entrato.</li><li><b>Tocco sbagliato</b>: l’amministratore può annullare l’ultima mossa.</li><li><b>Qualcuno se ne va</b>: entra il prossimo e la partita ricomincia.</li></ul>`,
    hostOnly: ['undo', 'extend'],
    init(ids, opts) {
      const s = { order: ids, opts, round: 1, cur: ids.slice(0, 2), queue: ids.slice(2), starter: 0, score: Object.fromEntries(ids.map((id) => [id, 0])), at: 0 }
      begin(s)
      return s
    },
    actions: {
      move(s, a, { pid, now }) {
        // Un doppio tocco non deve diventare la mossa dell'avversario.
        if (s.phase !== 'play' || s.cur[s.turnOf] !== pid || a.n !== s.moves.length || now - s.at < 300 || !Number.isInteger(a.i)) return
        const before = JSON.stringify({ ...s, undo: null })
        const cell = place(s, a.i)
        if (cell === null) return
        s.undo = before
        s.board[cell] = s.turnOf
        s.moves.push(cell)
        s.at = now
        s.line = winLine(s.board, cell)
        if (s.line) { s.won = s.turnOf; s.score[pid]++; s.phase = 'end' }
        else if (s.board.every((x) => x !== null)) s.phase = 'end'
        else s.turnOf = 1 - s.turnOf
      },
      undo(s) { if (s.undo && s.phase !== 'over') Object.assign(s, JSON.parse(s.undo), { undo: null, opts: s.opts }) },
      next(s, a, { pid, isHost }) {
        if (s.phase !== 'end' || !(isHost || s.cur.includes(pid))) return
        if (s.opts.goal && s.order.some((id) => s.score[id] >= s.opts.goal)) { s.phase = 'over'; s.undo = null; return }
        s.round++
        rotate(s)
        begin(s)
      },
      extend(s) {
        if (s.phase !== 'over' || s.order.length < 2) return
        s.opts.goal = 0
        s.round++
        rotate(s)
        begin(s)
      },
    },
    leave(s, pid) {
      if (!s.order.includes(pid)) return
      s.order = s.order.filter((id) => id !== pid)
      s.queue = s.queue.filter((id) => id !== pid)
      s.undo = null
      // Se la vittoria decisiva c'è già stata, la partita è finita anche se l'altro se ne va.
      if (s.phase === 'end' && s.opts.goal && s.order.some((id) => s.score[id] >= s.opts.goal)) s.phase = 'over'
      const i = s.cur.indexOf(pid)
      if (i < 0) return
      if (s.order.length < 2) { s.phase = 'over'; s.cur = s.cur.filter((id) => id !== pid); return }
      if (s.phase === 'over') { s.cur = s.order.slice(0, 2); s.queue = s.order.slice(2); s.won = null; return }
      s.cur = [s.cur[1 - i], s.queue.shift()]
      s.starter = 1
      s.round++
      begin(s)
    },
    view: (s) => ({ phase: s.phase, round: s.round, opts: s.opts, order: s.order, score: s.score, cur: s.cur, queue: s.queue, board: s.board, moves: s.moves, line: s.line, won: s.won, side: s.turnOf, now: s.phase === 'play' ? s.cur[s.turnOf] : null, canUndo: !!s.undo }),
    animate: (a, b) => (a.round === b.round && b.moves.length > a.moves.length ? { ms: b.line ? 900 : 480, key: 'moved', quiet: !b.line } : null),
    render(v, c) {
      const table = v.order.length > 2 ? leaders(v.order, v.score, c, 'Vittorie') : ''
      if (v.phase === 'over') {
        const top = Math.max(0, ...v.order.map((id) => v.score[id]))
        return `${podium(`Vince con ${top} ${top === 1 ? 'vittoria' : 'vittorie'}`, v.order.filter((id) => v.score[id] === top), c)}
          ${v.order.length < 2 ? '<p class="note">Per continuare servono almeno 2 giocatori.</p>' : c.isHost ? `${act('Continua senza limite', { t: 'extend' }, 'good')}${act('Ricomincia da zero', { room: 1, t: 'start', game: info.id, opts: v.opts }, 'main')}` : ''}${leaders(v.order, v.score, c, 'Vittorie')}`
      }
      const manual = (id) => c.players.some((p) => p.id === id && p.manual)
      const mine = v.phase === 'play' && (v.now === c.me || (c.isHost && manual(v.now)))
      const as = v.now === c.me ? {} : { as: v.now }
      const seat = (i) => `<div class="lato l${i} ${v.phase === 'play' && v.side === i ? 'tocca' : ''} ${v.won === i ? 'vince' : ''}"><i class="pezzo p${i}"></i><b>${esc(c.name(v.cur[i]))}</b><strong>${v.score[v.cur[i]]}</strong></div>`
      const end = v.phase === 'end'
      return `<section class="sfida still">${seat(0)}<span>VS</span>${seat(1)}</section>
        ${board(v, { mine, moved: !!c.ui.moved, send: (i) => esc(JSON.stringify({ t: 'move', i, n: v.moves.length, ...as })) })}
        ${end ? `<p class="esito">${v.won === null ? 'Pareggio!' : `${esc(c.name(v.cur[v.won]))} ha vinto!`}</p>${c.isHost || v.cur.includes(c.me) ? act(v.opts.goal && v.order.some((id) => v.score[id] >= v.opts.goal) ? 'Vedi chi ha vinto' : 'Altra partita', { t: 'next' }, 'main big') : ''}`
          : `<p class="turno">${v.now === c.me && !v.cur.some(manual) ? 'Tocca a te' : `Tocca a ${c.who(v.now)}`}</p>`}
        ${c.isHost && v.canUndo ? `<div class="pair">${act('Annulla l’ultima mossa', { t: 'undo' }, 'tiny')}</div>` : ''}
        ${v.queue.length ? `<p class="wait">In attesa: ${v.queue.map((id) => c.who(id)).join(' ')}</p>` : ''}${table}`
    },
  }
}
