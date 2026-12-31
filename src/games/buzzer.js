import { act, drawFrom, esc, local, shuffle } from '../util.js'
import { extender, leaders, podium } from '../parts.js'
import { ICON } from '../art.js'

export const SECONDS = 10
const WINDOW = 250 // attesa per confrontare chi ha premuto quasi insieme
const LAG = 600    // ritardo massimo riconosciuto a un telefono lento
const GRACE = 300  // una risposta toccata in tempo può arrivare poco dopo lo scadere
const points = (n) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n)} ${Math.abs(n) === 1 ? 'punto' : 'punti'}`

/** Quiz a prenotazione. questions: [domanda, giusta, [tre sbagliate], spiegazione, argomento] */
export function buzzerGame({ questions, topics, voice, showChoices, intro, ...info }) {
  const byVoice = (o) => voice && o.mode === 'voce'
  function nextCard(s, used, now) {
    if (!s.bag?.length) s.bag = shuffle(s.opts.topics.length ? s.opts.topics : Object.keys(topics))
    const topic = s.bag.pop() // gli argomenti scelti escono tutti con la stessa frequenza
    s.q = drawFrom(questions.map((_, i) => i).filter((i) => questions[i][4] === topic), used)
    const [, ok, wrong] = questions[s.q]
    s.choices = shuffle([ok, ...wrong])
    s.tried = []
    s.out = []
    s.last = null
    s.won = null
    s.undo = null
    s.seen = false
    open(s, now)
  }
  /** Riapre la prenotazione. turn cambia ogni volta: un tocco arrivato in ritardo non vale per la volta dopo. */
  function open(s, now) {
    Object.assign(s, { phase: 'ask', by: null, turn: s.turn + 1, openAt: now, closeAt: null, buzzes: [], shown: false })
  }
  const free = (s) => s.order.filter((id) => !s.out.includes(id))
  function show(s) { s.phase = 'reveal'; s.by = null; s.closeAt = null }
  const remember = (s) => { s.undo = null; if (byVoice(s.opts)) s.undo = JSON.stringify(s) }
  function right(s) {
    remember(s)
    s.score[s.by]++
    s.won = s.by
    s.last = { id: s.by, ok: true }
    show(s)
  }
  function wrong(s, now, late = false) {
    remember(s)
    s.score[s.by]--
    s.out.push(s.by)
    s.last = { id: s.by, ok: false, late }
    // Se la soluzione era già comparsa a tutti si correggono solo i punti.
    if (s.seen || !free(s).length || s.tried.length >= 3) show(s)
    else open(s, now)
  }
  return {
    ...info, phones: 'entrambi', min: 2, max: 20, onePhone: true,
    options: [
      { key: 'topics', label: 'Argomenti', def: [], multi: true, choices: Object.entries(topics) },
      { key: 'rounds', label: 'Quante domande', def: 10, choices: [[10, '10'], [20, '20'], [30, '30'], [50, '50'], [0, 'Infinite']] },
      ...(voice ? [{ key: 'mode', label: 'Come si risponde', def: 'scelta', choices: [['scelta', '4 risposte'], ['voce', 'A voce']] }] : []),
      { key: 'sound', label: 'Suoni', def: true, choices: [[true, 'Sì'], [false, 'No']] },
    ],
    rules: (o) => `<p>${intro} Chi preme per primo il pulsante ha <b>${SECONDS} secondi</b> per rispondere.</p>
      <h4>La domanda</h4><ul><li>Compare insieme su tutti i telefoni, anche su quello dell’amministratore, che <b>gioca come gli altri</b>. Chi pensa di sapere la risposta preme il <b>pulsante rosso</b>.</li><li>${byVoice(o) ? 'Chi si prenota risponde a voce, senza vedere niente.' : showChoices ? 'Le quattro risposte si vedono subito, ma può sceglierne una solo chi si è prenotato.' : 'Le quattro risposte compaiono solo dopo la prenotazione: prima pensaci.'}</li></ul>
      <h4>I punti</h4><ul><li><b>Risposta giusta</b>: un punto in più.</li><li><b>Risposta sbagliata</b>${byVoice(o) ? '' : ' o <b>tempo scaduto</b>'}: un punto in meno, e per quella domanda non si può più riprovare. Gli altri possono prenotarsi di nuovo.</li><li>I punti possono andare sotto zero.</li><li>La domanda finisce quando qualcuno indovina${byVoice(o) ? '' : ', quando resta una sola risposta'} o quando hanno sbagliato tutti.</li></ul>
      ${byVoice(o) ? `<h4>Controllare la risposta</h4><ul><li>La risposta esatta resta <b>nascosta a tutti</b>, amministratore compreso.</li><li>Chi si è prenotato la dice ad alta voce, poi tocca <b>Mostra risposta</b>: compare solo a lui, che dice con onestà se era giusta o sbagliata.</li><li>Se era sbagliata non la svela: gli altri possono ancora provare.</li><li>Con un solo telefono, dopo aver risposto lo prende in mano chi si è prenotato e guarda lui solo.</li><li>Allo scadere dei ${SECONDS} secondi decide il gruppo se accettare una risposta già iniziata. Se si tocca il pulsante sbagliato, l’amministratore può annullare.</li></ul>` : ''}
      <h4>Chi è stato più veloce</h4><ul><li>Conta il tempo passato da quando la domanda compare su ciascun telefono, così un collegamento più lento non penalizza.</li><li>Chi preme dopo il primo non perde nulla.</li></ul>
      <h4>Con meno telefoni</h4><ul><li>Chi è senza telefono si prenota a voce o battendo la mano sul tavolo: l’amministratore tocca il suo nome e gli passa il telefono.</li></ul>
      <h4>Fine</h4><ul><li>${o.rounds ? `Dopo ${o.rounds} domande` : 'Quando decidete voi'} vince chi ha più punti. Si possono sempre aggiungere domande.</li></ul>
      <h4>Casi particolari</h4><ul><li><b>Nessuno lo sa</b>: l’amministratore mostra la risposta e nessuno perde punti.</li><li><b>Prenotazione per errore</b>: l’amministratore può annullarla.</li><li><b>Domanda già nota o poco chiara</b>: l’amministratore la cambia.</li></ul>`,
    hostOnly: ['cancel', 'reveal', 'next', 'skip', 'undo', 'extend'],
    init(ids, opts, { used, now }) {
      const s = { order: ids, opts, round: 1, turn: 0, score: Object.fromEntries(ids.map((id) => [id, 0])) }
      nextCard(s, used, now)
      return s
    },
    actions: {
      buzz(s, a, { pid, now }) {
        if (s.phase !== 'ask' || a.turn !== s.turn || (s.closeAt && now > s.closeAt) || !free(s).includes(pid) || s.buzzes.some((b) => b.id === pid)) return
        const passed = Math.max(0, now - s.openAt)
        const said = Number.isFinite(a.ms) ? a.ms : passed
        s.buzzes.push({ id: pid, ms: Math.min(passed, Math.max(passed - LAG, said)) })
        s.closeAt ??= now + WINDOW
      },
      answer(s, a, { pid, now }) {
        // Il primo mezzo secondo non vale: è il dito che stava ancora premendo il pulsante.
        if (s.phase !== 'answer' || byVoice(s.opts) || pid !== s.by || a.turn !== s.turn || now - s.since < 400 || now >= s.deadline + GRACE) return
        if (!Number.isInteger(a.i) || !s.choices[a.i] || s.tried.includes(a.i)) return
        if (s.choices[a.i] === questions[s.q][1]) right(s)
        else { s.tried.push(a.i); wrong(s, now) }
      },
      /** A voce la risposta la guarda solo chi si è prenotato: ha già dato la sua e gli altri possono ancora provare. */
      peek(s, a, { pid }) { if (s.phase === 'answer' && byVoice(s.opts) && pid === s.by) s.shown = true },
      judge(s, a, { pid, isHost, now }) {
        if (pid !== s.by && !isHost) return
        if (s.phase !== 'answer' || !byVoice(s.opts) || !s.shown) return
        if (a.ok === true) right(s)
        else wrong(s, now)
      },
      cancel(s, a, { now }) { if (s.phase === 'answer' && !s.shown) open(s, now) },
      reveal(s) { if (s.phase === 'ask') { s.last = null; s.undo = null; show(s) } },
      next(s, a, { used, now }) {
        if (s.phase !== 'reveal') return
        if (s.opts.rounds && s.round >= s.opts.rounds) { s.phase = 'over'; s.undo = null; return }
        s.round++
        nextCard(s, used, now)
      },
      skip(s, a, { used, now }) { if (s.phase === 'ask') nextCard(s, used, now) },
      undo(s, a, { now }) {
        if (!s.undo || (s.phase !== 'ask' && s.phase !== 'reveal')) return
        const turn = s.turn + 1, seen = s.seen || s.phase === 'reveal'
        Object.assign(s, JSON.parse(s.undo), { opts: s.opts, turn, seen, since: now, deadline: now + SECONDS * 1000 })
      },
      extend(s, a, { used, now }) {
        if (s.order.length < 2) return
        s.opts.rounds = a.n === 0 ? 0 : Math.max(s.opts.rounds, s.round) + 10
        if (s.phase === 'over') { s.round++; nextCard(s, used, now) }
      },
    },
    /** Chiamato di continuo dal telefono dell'amministratore: assegna la prenotazione e fa scadere il tempo. */
    tick(s, now) {
      if (s.phase === 'ask' && s.closeAt && now >= s.closeAt) {
        const list = s.buzzes.filter((b) => free(s).includes(b.id))
        if (!list.length) { s.closeAt = null; s.buzzes = []; return true }
        s.by = list.reduce((a, b) => (b.ms < a.ms ? b : a)).id
        Object.assign(s, { phase: 'answer', since: now, deadline: now + SECONDS * 1000, buzzes: [], closeAt: null, undo: null })
        return true
      }
      if (s.phase === 'answer' && !byVoice(s.opts) && now >= s.deadline + GRACE) { wrong(s, now, true); return true }
      return false
    },
    /** Dopo una ricarica chi stava rispondendo riparte con il tempo pieno. */
    resume(s, now) { if (s.phase === 'answer') { s.since = now; s.deadline = now + SECONDS * 1000 } else if (s.phase === 'ask') open(s, now) },
    leave(s, pid, { now }) {
      if (!s.order.includes(pid)) return
      s.order = s.order.filter((id) => id !== pid)
      s.undo = null
      if (s.last?.id === pid) s.last = null
      if (s.won === pid) s.won = null
      if (s.order.length < 2) { s.phase = 'over'; return }
      if (s.phase === 'answer' && s.by === pid) { if (s.seen) show(s); else open(s, now) }
      if (s.phase === 'ask' && !free(s).length) show(s)
    },
    view(s, pid, { now, acts }) {
      const q = questions[s.q]
      const voiced = byVoice(s.opts)
      const reveal = s.phase === 'reveal'
      return {
        phase: s.phase, round: s.round, turn: s.turn, opts: s.opts, order: s.order, score: s.score, out: s.out, by: s.by,
        last: s.last, won: s.won, canUndo: !!s.undo, topic: q[4], text: q[0], voiced,
        left: s.phase === 'answer' ? Math.max(0, s.deadline - now) : null,
        shown: s.shown,
        pressed: s.buzzes.some((b) => b.id === pid),
        choices: !voiced && (showChoices || s.phase !== 'ask' || s.out.length) ? s.choices : null,
        tried: s.tried,
        answer: reveal || (voiced && s.phase === 'answer' && s.shown && acts(s.by)) ? { text: q[1], why: q[3] } : null,
      }
    },
    sound(a, b, me, isHost) {
      if (!b.opts.sound) return null
      if (a.phase === 'ask' && b.phase === 'answer') return isHost || b.by === me ? 'buzz' : null
      if (a.phase !== 'answer' || b.phase === 'answer' || !b.last || !(isHost || b.last.id === me)) return null
      return b.last.ok ? 'ok' : 'no'
    },
    render(v, c) {
      const board = leaders(v.order, v.score, c)
      if (v.phase === 'over') {
        const best = Math.max(...v.order.map((id) => v.score[id]))
        const win = v.order.filter((id) => v.score[id] === best)
        return `${podium(win.length > 1 ? `Vincono a pari merito con ${points(best)}` : `Vince con ${points(best)}`, win, c)}
          ${v.order.length < 2 ? '<p class="note">Per continuare servono almeno 2 giocatori.</p>' : c.isHost ? `<section class="panel"><h3>Continua a giocare</h3><p class="fine">I punti restano dove sono.</p>${extender('domande')}</section>${act('Ricomincia da zero', { room: 1, t: 'start', game: info.id, opts: v.opts })}` : ''}${board}`
      }
      const undo = c.isHost && v.canUndo ? act('Annulla', { t: 'undo' }, 'tiny') : ''
      const flash = v.last && !v.last.ok ? `<div class="flash bad"><span>${c.who(v.last.id)} ${v.last.late ? 'non ha risposto in tempo' : 'ha sbagliato'}: −1</span>${v.phase === 'ask' ? undo : ''}</div>` : ''
      const card = `<section class="ask-card t-${v.topic}"><header><i>${ICON[v.topic]}</i><b>${esc(topics[v.topic])}</b><span>${v.round}${v.opts.rounds ? ` di ${v.opts.rounds}` : ''}</span></header><h2 class="${v.text.length > 130 ? 'small' : ''}">${esc(v.text)}</h2></section>`
      const manual = (id) => c.players.some((p) => p.id === id && p.manual)
      const mine = v.phase === 'answer' && (v.by === c.me || (c.isHost && manual(v.by)))
      const as = v.by !== c.me ? { as: v.by } : {}
      const choices = v.choices ? `<div class="choices">${v.choices.map((x, i) => {
        const ok = v.answer && v.phase === 'reveal' && x === v.answer.text
        const no = v.tried.includes(i)
        return act(`<i>${'ABCD'[i]}</i><span>${esc(x)}</span>`, { t: 'answer', i, turn: v.turn, ...as }, `choice ${ok ? 'ok' : no ? 'no' : ''}`, mine && !no ? '' : 'disabled')
      }).join('')}</div>` : ''
      if (v.phase === 'reveal') {
        const last = v.opts.rounds && v.round >= v.opts.rounds
        return `${v.won ? `<div class="flash good"><span>${c.who(v.won)} ha indovinato: +1</span>${undo}</div>` : `${flash}<p class="status">${v.out.length ? 'Nessuno ha indovinato' : 'Nessuno si è prenotato'}</p>${undo && `<div class="pair">${undo}</div>`}`}
          ${card}${choices}<section class="card center solved-card">${choices ? '' : `<p class="kicker">La risposta è</p><h2 class="huge">${esc(v.answer.text)}</h2>`}${v.answer.why ? `<p>${esc(v.answer.why)}</p>` : `<p>La risposta giusta è <b>${esc(v.answer.text)}</b>.</p>`}</section>
          ${c.isHost ? act(last ? 'Vedi chi ha vinto' : 'Prossima domanda', { t: 'next' }, 'main big') : `<p class="wait">Tra poco ${last ? 'il risultato' : 'la prossima domanda'}</p>`}${board}`
      }
      if (v.phase === 'answer') {
        const byManual = manual(v.by)
        const name = `<b>${esc(c.name(v.by))}</b>`
        const verdict = (cls, by) => `<div class="pair">${act('Giusta', { t: 'judge', ok: true, ...by }, `good ${cls}`)}${act('Sbagliata', { t: 'judge', ok: false, ...by }, `red ${cls}`)}</div>`
        const voicePart = !v.voiced ? ''
          : mine && v.answer && c.ui.hide ? `<p class="wait">La risposta è coperta: può guardarla solo ${name}.</p>${local('Mostra di nuovo', { hide: false }, 'main big')}`
          : mine && v.answer ? `<p class="secret-answer">Risposta: <b>${esc(v.answer.text)}</b><small>${esc(v.answer.why)}</small></p><p class="wait">Se era sbagliata non dirla: gli altri possono ancora provare.</p>${verdict('big', as)}`
          : mine ? `<p class="wait">${byManual ? `${name} dice la risposta ad alta voce, poi prende il telefono e guarda solo ${name}.` : 'Di’ la tua risposta ad alta voce. Poi controlla: la vedrai solo tu.'}</p>${act('Mostra risposta', { t: 'peek', ...as }, 'main big')}`
          : `<p class="wait">${v.shown ? `${name} sta controllando la risposta` : `${name} risponde a voce, poi controlla`}</p>${c.isHost && v.shown ? `<details class="panel"><summary>${name} non riesce a segnare?</summary>${verdict('', {})}</details>` : ''}`
        return `<section class="onair ${mine ? 'me' : ''}"><div class="count" style="--gone:${(v.left - SECONDS * 1000) / 1000}s"><b data-end="${c.at + v.left}">${Math.ceil(v.left / 1000)}</b></div><p>${mine && v.by === c.me ? '<b>Tocca a te!</b>' : `${c.who(v.by)} risponde`}</p></section>
          ${card}${choices}${voicePart}${v.voiced || mine ? '' : '<p class="wait">Se sbaglia potete prenotarvi di nuovo.</p>'}
          ${c.isHost && !v.shown ? `<div class="pair">${act('Annulla la prenotazione', { t: 'cancel' }, 'quiet')}</div>` : ''}`
      }
      const names = c.isHost ? v.order.filter(manual) : []
      const canBuzz = v.order.includes(c.me) && !v.out.includes(c.me)
      const onlyMe = names.length && names.length >= v.order.filter((id) => id !== c.me).length
      const grid = names.length ? `<section class="panel"><h3>Chi si è prenotato per primo?</h3><div class="grid">${(onlyMe && v.order.includes(c.me) ? [c.me, ...names] : names).map((id) => act(c.who(id), { t: 'buzz', turn: v.turn, ...(id === c.me ? {} : { as: id }) }, 'player', v.out.includes(id) ? 'disabled' : '')).join('')}</div></section>` : ''
      const buzzer = onlyMe ? '' : !v.order.includes(c.me) ? '' : canBuzz
        ? `<button class="buzzer ${v.pressed ? 'down' : ''}" data-act="${esc(JSON.stringify({ t: 'buzz', turn: v.turn, ms: 0 }))}" ${v.pressed ? 'disabled' : ''}><span>${v.pressed ? 'Preso!' : 'LO SO!'}</span></button>`
        : '<p class="status">Per questa domanda hai già risposto</p>'
      return `${flash}${card}${choices}${buzzer}${grid}
        ${c.isHost ? `<div class="pair">${act('Nessuno lo sa', { t: 'reveal' }, 'tiny', 'data-confirm="Nessuno vuole provare? La risposta comparirà a tutti."')}${act('Cambia domanda', { t: 'skip' }, 'tiny')}</div>` : v.order.includes(c.me) ? '' : '<p class="wait">Stai guardando, entrerai dalla prossima partita.</p>'}
        ${board}${c.isHost ? `<details class="panel"><summary>Aggiungi domande${v.opts.rounds ? '' : ' (ora sono infinite)'}</summary>${extender('domande')}</details>` : ''}`
    },
  }
}
