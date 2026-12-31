// Giochi a squadre e a tempo su un telefono solo: Parole vietate e Mimo.
import { act, drawFrom, esc, local, pick, randInt, shuffle } from '../util.js'
import { ICON } from '../art.js'
import { podium } from '../parts.js'

export const TEAMS = ['Rossi', 'Blu']
const other = (t) => 1 - t
const signed = (n) => (n < 0 ? `−${-n}` : String(n))

/** Punti di un turno: dipendono solo dall'elenco delle carte, così correggere un errore non può sbagliare i conti. */
export function count(played, team, opts) {
  const pts = [0, 0]
  let skipped = 0
  const bad = () => { if (opts.penalty === 'altri') pts[other(team)]++; else pts[team]-- }
  for (const { r } of played) {
    if (r === 0 || r === 1) pts[r]++
    else if (r === 'err') bad()
    else if (r === 'skip' && ++skipped > opts.free) bad()
  }
  return { pts, skipped }
}
const least = (s, team) => s.teams[team].reduce((a, id) => (s.done[id] < s.done[a] ? id : a))
/** Prepara il turno: a spiegare va chi della squadra l'ha fatto meno volte. */
function ready(s) {
  Object.assign(s, { phase: s.opts.die && !s.owed ? 'roll' : 'ready', by: least(s, s.team), face: s.owed ? 'doppio' : 'classico', given: s.owed, only: null, holder: null, played: [], q: null, held: [], paused: false })
}
function deal(s, pool, used, now) {
  s.q = s.held.pop() ?? drawFrom(pool(s.opts), used)
  s.n++
  s.since = now
}
const total = (s) => s.opts.time * (s.face === 'doppio' ? 2 : 1) * 1000
const may = (s, pid, isHost) => isHost || pid === s.by
const holds = (s, a, pid) => s.phase === 'play' && !s.paused && pid === s.holder && a.n === s.n
const fits = (s) => s.teams.every((t) => t.length >= 2)

/**
 * info: nome e copertina. faces: effetti del dado [nome, spiegazione, promemoria durante il turno]. die: le sei facce.
 * pool: carte pescabili con le opzioni scelte. title, lines: cosa c'è scritto su una carta. verb: «Spiega» o «Mima».
 */
export const teamGame = ({ info, faces: FACES, die: DIE, options = [], rules, pool, title, lines, kind = () => null, verb, check }) => ({
  ...info, phones: 'uno',
  min: 4, max: 20, onePhone: true,
  options: [...options,
    { key: 'time', label: 'Durata del turno', def: 60, choices: [[45, '45 secondi'], [60, '1 minuto'], [90, '1 minuto e mezzo'], [120, '2 minuti']] },
    { key: 'die', label: 'Dado prima di ogni turno', def: true, choices: [[true, 'Sì'], [false, 'No']] },
    { key: 'free', label: 'Scarti gratis per turno', def: 3, choices: [[0, 'Nessuno'], [1, '1'], [3, '3'], [5, '5']] },
    { key: 'penalty', label: 'Errori e scarti in più', def: 'meno', choices: [['meno', '−1 a chi sbaglia'], ['altri', '+1 agli avversari']] },
    { key: 'sound', label: 'Suoni', def: true, choices: [[true, 'Sì'], [false, 'No']] },
  ],
  rules,
  hostOnly: ['move', 'mix', 'go', 'teams', 'take', 'end', 'more'],
  init(ids, opts) {
    const s = { order: ids, opts, teams: [ids.filter((_, i) => i % 2 === 0), ids.filter((_, i) => i % 2)], score: [0, 0], turns: [0, 0], done: Object.fromEntries(ids.map((id) => [id, 0])), team: randInt(2), round: 0, n: 0, owed: false }
    return Object.assign(s, { phase: 'teams', played: [], paused: false, face: 'classico', q: null })
  },
  actions: {
    move(s, a) {
      if (s.phase !== 'teams' || !s.order.includes(a.id)) return
      const from = s.teams.findIndex((t) => t.includes(a.id))
      s.teams[from] = s.teams[from].filter((id) => id !== a.id)
      s.teams[other(from)].push(a.id)
    },
    mix(s) {
      if (s.phase !== 'teams') return
      const ids = shuffle(s.order)
      s.teams = [ids.filter((_, i) => i % 2 === 0), ids.filter((_, i) => i % 2)]
    },
    go(s) { if (s.phase === 'teams' && fits(s)) { s.round++; ready(s) } },
    teams(s) { if (s.phase === 'roll' || s.phase === 'ready') s.phase = 'teams' },
    roll(s, a, { pid, isHost }) {
      if (s.phase !== 'roll' || !may(s, pid, isHost)) return
      s.face = pick(DIE)
      // Con un compagno solo non c'è nulla da scegliere.
      if (s.face === 'uno' && s.teams[s.team].length === 2) s.only = s.teams[s.team].find((id) => id !== s.by)
      s.phase = 'ready'
    },
    only(s, a, { pid, isHost }) { if (s.phase === 'ready' && s.face === 'uno' && may(s, pid, isHost) && a.id !== s.by && s.teams[s.team].includes(a.id)) s.only = a.id },
    /** La carta compare solo sul telefono che dà il via. */
    start(s, a, { pid, isHost, used, now }) {
      if (s.phase !== 'ready' || !may(s, pid, isHost) || (s.face === 'uno' && !s.only)) return
      s.phase = 'play'
      s.holder = pid
      s.deadline = now + total(s)
      deal(s, pool, used, now)
      s.since = 0
    },
    mark(s, a, { pid, used, now }) {
      // Un doppio tocco non deve segnare anche la carta appena arrivata.
      if (!holds(s, a, pid) || now - s.since < 350 || now >= s.deadline) return
      if (!(a.r === 'skip' || a.r === 'err' || a.r === s.team || (s.face === 'dentro' && a.r === other(s.team)))) return
      s.played.push({ q: s.q, r: a.r })
      deal(s, pool, used, now)
    },
    /** Torna alla carta precedente, segnata per sbaglio. */
    back(s, a, { pid, now }) {
      if (!holds(s, a, pid) || !s.played.length) return
      s.held.push(s.q)
      s.q = s.played.pop().q
      s.n++
      s.since = now
    },
    pause(s, a, { pid, isHost, now }) {
      if (s.phase !== 'play' || (pid !== s.holder && !isHost)) return
      if (s.paused) { s.paused = false; s.deadline = now + s.rest } else { s.paused = true; s.rest = Math.max(0, s.deadline - now) }
    },
    take(s, a, { pid }) { if (s.phase === 'play') s.holder = pid },
    fix(s, a, { pid, isHost }) {
      const x = s.phase === 'recap' && (isHost || pid === s.holder) && s.played[a.i]
      if (x && (['skip', 'err', 'none'].includes(a.r) || a.r === s.team || (s.face === 'dentro' && a.r === other(s.team)))) x.r = a.r
    },
    next(s, a, { pid, isHost }) {
      if (s.phase !== 'recap' || !(isHost || pid === s.holder)) return
      close(s)
      s.round++
      ready(s)
    },
    end(s) {
      if (s.phase === 'recap') close(s)
      else if (s.phase !== 'roll' && s.phase !== 'ready') return
      s.phase = 'over'
    },
    more(s) { if (s.phase === 'over' && s.order.length >= 4) { s.round++; if (fits(s)) ready(s); else s.phase = 'teams' } },
  },
  tick(s, now) {
    if (s.phase !== 'play' || s.paused || now < s.deadline) return false
    s.played.push({ q: s.q, r: 'none' })
    s.phase = 'recap'
    return true
  },
  /** Dopo una ricarica si riparte in pausa, con la carta coperta. */
  resume(s, now) {
    const rest = s.deadline - now
    if (s.phase === 'play' && !s.paused && rest > 0) { s.paused = true; s.rest = Math.min(total(s), rest) }
  },
  leave(s, pid) {
    if (!s.order.includes(pid)) return
    s.order = s.order.filter((id) => id !== pid)
    s.teams = s.teams.map((t) => t.filter((id) => id !== pid))
    if (s.phase === 'over') return
    if (s.order.length < 4) { if (s.phase === 'recap') close(s); s.phase = 'over'; return }
    if (s.phase === 'teams') return
    if (!fits(s)) { if (s.phase === 'recap') close(s); s.phase = 'teams'; return }
    // Il turno di chi è uscito si rigioca con un compagno.
    if (s.phase !== 'recap' && (s.by === pid || s.only === pid || s.holder === pid)) ready(s)
    // Se nella squadra resta un compagno solo, è lui a indovinare.
    else if (s.phase === 'ready' && s.face === 'uno' && s.teams[s.team].length === 2) s.only = s.teams[s.team].find((id) => id !== s.by)
  },
  view(s, pid, { now }) {
    const play = s.phase === 'play'
    const mine = s.teams.findIndex((t) => t.includes(pid))
    // La vede chi ha il telefono in mano. Gli avversari la controllano dal proprio, tranne quando indovinano anche loro.
    const sees = play && !s.paused && (pid === s.holder || (mine === other(s.team) && s.face !== 'dentro'))
    const { pts, skipped } = count(s.played, s.team, s.opts)
    return {
      phase: s.phase, order: s.order, opts: s.opts, teams: s.teams, score: s.score.map((x, i) => x + (play || s.phase === 'recap' ? pts[i] : 0)), pts, skipped, turns: s.turns,
      team: s.team, by: s.by, face: s.phase === 'roll' ? null : s.face, given: s.given, only: s.only, holder: s.holder, round: s.round, n: s.n, paused: s.paused, done: s.done,
      left: play ? (s.paused ? s.rest : Math.max(0, s.deadline - now)) : null, total: total(s), can: s.played.length > 0, len: s.played.length, hit: s.played.at(-1)?.r ?? null,
      word: sees ? { title: title(s.q), lines: lines(s.q), kind: kind(s.q) } : null, played: s.phase === 'recap' ? s.played.map(({ q, r }) => ({ w: title(q), r })) : null,
    }
  },
  animate: (a, b) => (a.phase === 'roll' && b.phase === 'ready' ? { ms: 1500, key: 'rolling' } : null),
  sound(a, b, me, isHost) {
    if (!b.opts.sound || !(isHost || b.holder === me)) return null
    if (a.phase === 'play' && b.phase === 'recap') return 'buzz'
    if (a.phase !== 'play' || b.phase !== 'play' || b.len <= a.len) return null
    return typeof b.hit === 'number' ? 'ok' : b.pts.join() !== a.pts.join() ? 'no' : null
  },
  render(v, c) {
    const n = c.who
    const name = (id) => `<b>${esc(c.name(id))}</b>`
    const board = `<div class="duello still">${TEAMS.map((t, i) => `<div class="team${i} ${i === v.team && v.phase !== 'over' && v.phase !== 'teams' ? 'ora' : ''}"><span>${t}</span><b>${signed(v.score[i])}</b></div>`).join('')}</div>`
    if (v.phase === 'teams') {
      const ok = v.teams.every((t) => t.length >= 2)
      return `${v.round ? board : ''}<h2 class="status">Le squadre</h2><div class="rosa still">${v.teams.map((t, i) => `<section class="team${i}"><h3>${TEAMS[i]}</h3>${t.map((id) => (c.isHost ? act(n(id), { t: 'move', id }, 'player') : n(id))).join('')}</section>`).join('')}</div>
        ${c.isHost ? `<p class="wait">${ok ? 'Tocca un nome per spostarlo nell’altra squadra.' : 'Servono almeno due giocatori per squadra.'}</p>${act(v.round ? 'Riprendi la partita' : 'Squadre pronte', { t: 'go' }, 'main big', ok ? '' : 'disabled')}<div class="pair">${act('Mescola', { t: 'mix' }, 'tiny')}</div>` : `<p class="wait">${n(c.hostId)} sta facendo le squadre</p>`}`
    }
    if (v.phase === 'over') {
      const best = Math.max(...v.score)
      const win = [0, 1].filter((i) => v.score[i] === best)
      return `${podium(win.length > 1 ? 'Parità! Ancora un turno per squadra?' : `Vincono i ${TEAMS[win[0]]}`, win.length > 1 ? [] : v.teams[win[0]], c)}${board}
        ${c.isHost ? `${v.order.length < 4 ? '<p class="note">Per continuare servono almeno 4 giocatori.</p>' : act('Continua a giocare', { t: 'more' }, 'main big')}${act('Ricomincia da zero', { room: 1, t: 'start', game: info.id, opts: v.opts })}` : ''}`
    }
    const mayAct = c.isHost || c.me === v.by
    const [label, text] = v.face ? FACES[v.face] : []
    if (v.phase === 'roll' || v.phase === 'ready') {
      const gap = v.turns[0] !== v.turns[1]
      const stop = c.isHost ? `<div class="pair">${act('Cambia squadre', { t: 'teams' }, 'tiny')}${v.turns[0] + v.turns[1] ? act('Fine partita', { t: 'end' }, 'tiny', `data-confirm="${gap ? `I ${TEAMS[v.turns[0] < v.turns[1] ? 0 : 1]} hanno giocato un turno in meno. Finire lo stesso?` : 'Finire la partita?'}"`) : ''}</div>` : ''
      const intro = `${board}<p class="turno">${verb} ${n(v.by)}</p>`
      if (v.phase === 'roll') return `${intro}<section class="tray"><div class="lancio"><span class="facciata">${ICON.dentro}</span></div>${mayAct ? act('Lancia il dado', { t: 'roll' }, 'main big') : `<p class="wait">${name(v.by)} sta per lanciare il dado</p>`}</section>${stop}`
      const cube = v.opts.die ? `<section class="tray"><div class="lancio">${c.ui.rolling ? `<span class="toss" style="--i:0"><span class="cube to1">${[v.face, 'uno', 'doppio', 'statua', 'dentro', 'classico'].map((f, i) => `<span class="side s${i + 1} facciata">${ICON[f]}</span>`).join('')}</span></span>` : `<span class="facciata">${ICON[v.face]}</span>`}</div>${c.ui.rolling ? '' : `<h2>${label}</h2><p class="wait">${v.given ? 'Gli avversari hanno appena avuto il tempo doppio: ora tocca a voi.' : text}</p>`}</section>` : ''
      if (c.ui.rolling) return `${intro}${cube}`
      const choose = v.face === 'uno' && v.teams[v.team].length > 2 ? `<section class="panel"><h3>Chi può indovinare?</h3><div class="grid">${v.teams[v.team].filter((id) => id !== v.by).map((id) => act(n(id), { t: 'only', id }, `player ${v.only === id ? 'good' : ''}`, `aria-pressed="${v.only === id}" ${mayAct ? '' : 'disabled'}`)).join('')}</div></section>` : v.face === 'uno' ? `<p class="status">Può indovinare solo ${n(v.only)}</p>` : ''
      return `${intro}${cube}${choose}
        ${mayAct ? `<p class="wait">${v.face === 'statua' || verb === 'Mima' ? `Il telefono lo prende uno dei ${TEAMS[other(v.team)]}. ${verb === 'Mima' ? `Mostra la carta a ${name(v.by)} e tocca i pulsanti, così ha le mani libere.` : `${name(v.by)} non lo tocca.`}` : `Il telefono lo prende ${name(v.by)}. Uno dei ${TEAMS[other(v.team)]} guarda da dietro.`}</p>${act('Via!', { t: 'start' }, 'main big', v.face === 'uno' && !v.only ? 'disabled' : '')}` : `<p class="wait">${name(v.by)} sta per iniziare</p>`}${stop}`
    }
    const free = Math.max(0, v.opts.free - v.skipped)
    const cost = v.opts.penalty === 'altri' ? '+1 a loro' : '−1'
    if (v.phase === 'play') {
      const holding = c.me === v.holder
      const time = `<div class="tempo">${v.paused ? `<div class="count" style="animation:none;--turn:${Math.round((v.left / v.total) * 360)}deg"><b>${Math.ceil(v.left / 1000)}</b></div>` : `<div class="count" style="animation-duration:${v.total / 1000}s;--gone:${(v.left - v.total) / 1000}s"><b data-hot="5" data-end="${c.at + v.left}">${Math.ceil(v.left / 1000)}</b></div>`}<p><b>${v.opts.die ? label : `${verb} ${esc(c.name(v.by))}`}</b>${v.face === 'uno' ? `Indovina solo ${name(v.only)}` : FACES[v.face][2] ?? `Indovinano i ${TEAMS[v.team]}`}</p>${(holding || c.isHost) && !v.paused ? act('Pausa', { t: 'pause' }, 'tiny') : ''}</div>`
      if (v.paused) return `${board}${time}<section class="card center"><h2>In pausa</h2><p>La carta è coperta e il tempo è fermo.</p></section>${holding || c.isHost ? act('Riprendi', { t: 'pause' }, 'main big') : ''}`
      const covered = v.word && c.ui.hide // il telefono può aver cambiato mano mentre l'app era chiusa
      if (covered) return `${board}${time}<section class="card center"><h2>Carta coperta</h2><p>${holding ? 'La vede solo chi ha il telefono in mano per questo turno.' : 'La controllano solo gli avversari di chi gioca.'}</p></section>${local('Mostra la carta', { hide: false }, 'main big')}`
      const card = v.word ? `<section class="parola team${v.team}"><h2>${esc(v.word.title)}</h2>${v.word.lines.length ? `<ul>${v.word.lines.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>` : ''}${v.word.kind ? `<p class="tipo">${ICON[v.word.kind[0]]}${esc(v.word.kind[1])}</p>` : ''}</section>` : ''
      if (!holding) return `${board}${time}${card || `<section class="card center"><h2>${v.face === 'dentro' || v.teams[v.team].includes(c.me) ? 'Indovina!' : 'Si gioca'}</h2><p>${verb === 'Mima' ? 'Guarda' : 'Ascolta'} ${name(v.by)}: la carta è sull’altro telefono.</p></section>`}${card ? `<p class="wait">${check}</p>` : ''}${c.isHost ? `<div class="pair">${act('Porta la carta su questo telefono', { t: 'take' }, 'quiet', 'data-confirm="La carta comparirà qui. I compagni di chi gioca non devono vederla."')}</div>` : ''}`
      const press = (html, r, cls) => act(html, { t: 'mark', r, n: v.n }, cls)
      return `${board}${time}${card}<div class="scelta still">${v.face === 'dentro' ? TEAMS.map((t, i) => press(`${t}<small>indovinata +1</small>`, i, `k team${i}`)).join('') : press('Indovinata', v.team, 'good')}${press(`Scarta<small>${free ? `${free === 1 ? 'ancora 1 gratis' : `ancora ${free} gratis`}` : cost}</small>`, 'skip', '')}${press(`Errore<small>${cost}</small>`, 'err', 'red')}</div>
        ${v.can ? `<div class="pair">${act('Torna alla carta di prima', { t: 'back', n: v.n }, 'quiet')}</div>` : ''}`
    }
    // Riepilogo del turno
    const edit = c.isHost || c.me === v.holder
    const kinds = [...(v.face === 'dentro' ? [[0, 'Rossi'], [1, 'Blu']] : [[v.team, 'Sì']]), ['skip', 'Scarto'], ['err', 'Errore'], ['none', '–']]
    const next = TEAMS[other(v.team)]
    return `${board}<section class="card center"><p>Tempo scaduto! Per i ${TEAMS[v.team]}</p><h2 class="huge">${v.pts[v.team] > 0 ? '+' : ''}${signed(v.pts[v.team])}</h2>${v.pts[other(v.team)] ? `<p>e +${v.pts[other(v.team)]} ai ${next}</p>` : ''}</section>
      ${edit ? `${act(`Tocca ai ${next}`, { t: 'next' }, 'main big')}` : '<p class="wait">Tra poco tocca all’altra squadra</p>'}
      <section class="panel still"><h3>Le carte del turno</h3><p class="fine">${edit ? 'Qualcosa non torna? Correggi qui, prima di andare avanti. Con «–» la carta non conta.' : 'Con «–» la carta non conta.'}</p><ul class="esiti">${v.played.map((x, i) => `<li><b>${esc(x.w)}</b><div class="seg">${kinds.map(([r, l]) => `<button data-act="${esc(JSON.stringify({ t: 'fix', i, r }))}" aria-pressed="${x.r === r}" ${edit ? '' : 'disabled'} aria-label="${esc(x.w)}: ${l === '–' ? 'non conta' : l}">${l}</button>`).join('')}</div></li>`).join('')}</ul></section>
      ${c.isHost ? `<div class="pair">${act('Fine partita', { t: 'end' }, 'tiny', `data-confirm="${v.turns[v.team] + 1 > v.turns[other(v.team)] ? `I ${next} hanno giocato un turno in meno. Finire lo stesso?` : 'Finire la partita?'}"`)}</div>` : ''}`
  },
})
/** Chiude il turno: somma i punti e passa la mano. */
function close(s) {
  const { pts } = count(s.played, s.team, s.opts)
  s.score = s.score.map((x, i) => x + pts[i])
  s.played = []
  s.turns[s.team]++
  if (s.by in s.done) s.done[s.by]++
  s.owed = s.face === 'doppio' && !s.given
  s.team = other(s.team)
}
