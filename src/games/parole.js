import { act, drawFrom, esc, pick, randInt, shuffle } from '../util.js'
import { WORDS } from '../data/parole.js'
import { ICON } from '../art.js'
import { podium } from '../parts.js'

export const TEAMS = ['Rossi', 'Blu']
export const FACES = {
  classico: ['Classico', 'Nessuna novità: indovina la squadra di chi spiega.'],
  uno: ['Uno solo', 'Chi spiega sceglie un solo compagno: può indovinare soltanto lui.'],
  doppio: ['Tempo doppio', 'Il turno dura il doppio. Per giustizia vale anche per gli avversari nel turno dopo.'],
  statua: ['Statua', 'Chi spiega resta immobile. Il telefono lo tiene un avversario, che glielo mostra e tocca i pulsanti.'],
  dentro: ['Dentro tutti', 'Indovinano tutte e due le squadre: il punto va a chi dice prima la parola.'],
}
/** Le sei facce del dado: cinque effetti, con «Classico» su due facce. */
const DIE = ['classico', 'uno', 'doppio', 'statua', 'dentro', 'classico']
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
  Object.assign(s, { phase: s.opts.die && !s.owed ? 'roll' : 'ready', by: least(s, s.team), face: s.owed ? 'doppio' : 'classico', given: s.owed, only: null, holder: null, played: [], q: null, held: null, paused: false })
}
function deal(s, used, now) {
  s.q = s.held ?? drawFrom(WORDS.map((_, i) => i), used)
  s.held = null
  s.n++
  s.since = now
}
const total = (s) => s.opts.time * (s.face === 'doppio' ? 2 : 1) * 1000
const may = (s, pid, isHost) => isHost || pid === s.by
const holds = (s, a, pid) => s.phase === 'play' && !s.paused && pid === s.holder && a.n === s.n
const fits = (s) => s.teams.every((t) => t.length >= 2)

export default {
  id: 'parole', phones: 'uno', name: 'Parole vietate', tag: 'Falla indovinare senza dirle', color: 'cherry',
  min: 4, max: 20, onePhone: true,
  options: [
    { key: 'time', label: 'Durata del turno', def: 60, choices: [[45, '45 secondi'], [60, '1 minuto'], [90, '1 minuto e mezzo'], [120, '2 minuti']] },
    { key: 'die', label: 'Dado prima di ogni turno', def: true, choices: [[true, 'Sì'], [false, 'No']] },
    { key: 'free', label: 'Scarti gratis per turno', def: 3, choices: [[0, 'Nessuno'], [1, '1'], [3, '3'], [5, '5']] },
    { key: 'penalty', label: 'Errori e scarti in più', def: 'meno', choices: [['meno', '−1 a chi sbaglia'], ['altri', '+1 agli avversari']] },
    { key: 'sound', label: 'Suoni', def: true, choices: [[true, 'Sì'], [false, 'No']] },
  ],
  rules: (o) => {
    const cost = o.penalty === 'altri' ? 'un punto agli avversari' : 'un punto in meno'
    return `<p>Due squadre. Uno spiega la parola in alto sulla carta, i compagni devono dirla. Le <b>cinque parole sotto sono vietate</b>. Basta un telefono, che passa di mano.</p>
    <h4>Le squadre</h4><ul><li>Servono almeno quattro giocatori, due per squadra. L'app li divide, voi li spostate toccando il nome.</li><li>Sedetevi alternati, così ci si controlla a vicenda.</li><li>A ogni turno cambia chi spiega: l'app chiama chi l'ha fatto meno volte.</li></ul>
    <h4>Il turno</h4><ul>${o.die ? '<li>Chi spiega lancia il dado, prima che parta il tempo.</li>' : ''}<li>Chi spiega prende il telefono e tocca <b>Via</b>. Un avversario si mette alle sue spalle e controlla.</li><li>Parte il tempo: <b>${o.time} secondi</b>. Si passa da una carta all'altra finché non scade.</li><li>I compagni possono provare quante volte vogliono: sbagliare parola non costa nulla.</li></ul>
    <h4>I pulsanti</h4><ul><li><b>Indovinata</b>: un punto alla squadra.</li><li><b>Scarta</b>: si cambia carta. ${o.free ? `I primi ${o.free === 1 ? 'scarto è gratis' : `${o.free} scarti del turno sono gratis`}, dal ${o.free + 1}° ognuno costa ${cost}.` : `Ogni scarto costa ${cost}.`}</li><li><b>Errore</b>: è stata detta una cosa proibita. Si cambia carta e costa ${cost}.</li></ul>
    <h4>Cosa non si può fare</h4><ul><li>Dire la parola da indovinare, una delle cinque vietate o <b>una loro parte</b>: con «portafoglio» non si dice «foglio».</li><li>Usare plurali, diminutivi, verbi della stessa famiglia, abbreviazioni o traduzioni.</li><li>Fare gesti, versi o rumori.</li><li>Dire «fa rima con», «suona come» o «inizia con la lettera».</li><li>Cantare invece si può, purché senza parole vietate.</li></ul>
    ${o.die ? `<h4>Il dado</h4><ul class="facce">${Object.entries(FACES).map(([k, [name, text]]) => `<li><i>${ICON[k]}</i><span><b>${name}</b>: ${text}</span></li>`).join('')}</ul><p>Dopo un «Tempo doppio» gli avversari non lanciano: hanno già il loro tempo doppio.</p>` : ''}
    <h4>Fine del turno</h4><ul><li>L'app mostra tutte le carte giocate. Se un pulsante è stato toccato per sbaglio, si corregge lì e i punti si ricalcolano.</li><li>La carta rimasta a metà non conta. Se la parola è stata detta proprio allo scadere, decidete voi e segnatela.</li></ul>
    <h4>Fine della partita</h4><ul><li>Si gioca <b>finché volete</b>. Per essere giusti, fermatevi quando tutti hanno spiegato lo stesso numero di volte: l'app avvisa se una squadra ha giocato un turno in meno.</li><li>Vince chi ha più punti. In parità, ancora un turno per squadra.</li></ul>
    <h4>Come nella scatola</h4><p>Nelle istruzioni originali nessuno scarto è gratis e ogni errore o scarto dà un punto agli avversari. Per giocare così scegli «Nessuno» e «+1 agli avversari».</p>
    <h4>Casi particolari</h4><ul><li><b>Non siete d'accordo su un errore</b>: mettete in pausa, il tempo si ferma e la carta si copre.</li><li><b>Dentro tutti</b>: anche l'avversario che controlla può vedere la carta, quindi lui non indovina.</li><li><b>Qualcuno esce</b>: se una squadra resta con meno di due giocatori si rifanno le squadre e i punti restano.</li><li><b>Più telefoni collegati</b>: la carta compare su quello che tocca «Via» e agli avversari, mai ai compagni.</li></ul>`
  },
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
      deal(s, used, now)
      s.since = 0
    },
    mark(s, a, { pid, used, now }) {
      // Un doppio tocco non deve segnare anche la carta appena arrivata.
      if (!holds(s, a, pid) || now - s.since < 350 || now >= s.deadline) return
      if (!(a.r === 'skip' || a.r === 'err' || a.r === s.team || (s.face === 'dentro' && a.r === other(s.team)))) return
      s.played.push({ q: s.q, r: a.r })
      deal(s, used, now)
    },
    /** Torna alla carta precedente, segnata per sbaglio. */
    back(s, a, { pid, now }) {
      if (!holds(s, a, pid) || !s.played.length) return
      s.held = s.q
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
  resume(s, now) { if (s.phase === 'play' && !s.paused) { s.paused = true; s.rest = Math.max(5000, Math.min(total(s), s.deadline - now)) } },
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
      word: sees ? WORDS[s.q] : null, played: s.phase === 'recap' ? s.played.map(({ q, r }) => ({ w: WORDS[q][0], r })) : null,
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
        ${c.isHost ? `${v.order.length < 4 ? '<p class="note">Per continuare servono almeno 4 giocatori.</p>' : act('Continua a giocare', { t: 'more' }, 'main big')}${act('Ricomincia da zero', { room: 1, t: 'start', game: 'parole', opts: v.opts })}` : ''}`
    }
    const mayAct = c.isHost || c.me === v.by
    const [label, text] = v.face ? FACES[v.face] : []
    if (v.phase === 'roll' || v.phase === 'ready') {
      const gap = v.turns[0] !== v.turns[1]
      const stop = c.isHost ? `<div class="pair">${act('Cambia squadre', { t: 'teams' }, 'tiny')}${v.turns[0] + v.turns[1] ? act('Fine partita', { t: 'end' }, 'tiny', `data-confirm="${gap ? `I ${TEAMS[v.turns[0] < v.turns[1] ? 0 : 1]} hanno giocato un turno in meno. Finire lo stesso?` : 'Finire la partita?'}"`) : ''}</div>` : ''
      const intro = `${board}<p class="turno">Spiega ${n(v.by)}</p>`
      if (v.phase === 'roll') return `${intro}<section class="tray"><div class="lancio"><span class="facciata">${ICON.dentro}</span></div>${mayAct ? act('Lancia il dado', { t: 'roll' }, 'main big') : `<p class="wait">${name(v.by)} sta per lanciare il dado</p>`}</section>${stop}`
      const cube = v.opts.die ? `<section class="tray"><div class="lancio">${c.ui.rolling ? `<span class="toss" style="--i:0"><span class="cube to1">${[v.face, 'uno', 'doppio', 'statua', 'dentro', 'classico'].map((f, i) => `<span class="side s${i + 1} facciata">${ICON[f]}</span>`).join('')}</span></span>` : `<span class="facciata">${ICON[v.face]}</span>`}</div>${c.ui.rolling ? '' : `<h2>${label}</h2><p class="wait">${v.given ? 'Gli avversari hanno appena avuto il tempo doppio: ora tocca a voi.' : text}</p>`}</section>` : ''
      if (c.ui.rolling) return `${intro}${cube}`
      const choose = v.face === 'uno' && v.teams[v.team].length > 2 ? `<section class="panel"><h3>Chi può indovinare?</h3><div class="grid">${v.teams[v.team].filter((id) => id !== v.by).map((id) => act(n(id), { t: 'only', id }, `player ${v.only === id ? 'good' : ''}`, `aria-pressed="${v.only === id}" ${mayAct ? '' : 'disabled'}`)).join('')}</div></section>` : v.face === 'uno' ? `<p class="status">Può indovinare solo ${n(v.only)}</p>` : ''
      return `${intro}${cube}${choose}
        ${mayAct ? `<p class="wait">${v.face === 'statua' ? `Il telefono lo prende uno dei ${TEAMS[other(v.team)]}. ${name(v.by)} non lo tocca.` : `Il telefono lo prende ${name(v.by)}. Uno dei ${TEAMS[other(v.team)]} guarda da dietro.`}</p>${act('Via!', { t: 'start' }, 'main big', v.face === 'uno' && !v.only ? 'disabled' : '')}` : `<p class="wait">${name(v.by)} sta per iniziare</p>`}${stop}`
    }
    const free = Math.max(0, v.opts.free - v.skipped)
    const cost = v.opts.penalty === 'altri' ? '+1 a loro' : '−1'
    if (v.phase === 'play') {
      const holding = c.me === v.holder
      const time = `<div class="tempo">${v.paused ? `<div class="count" style="animation:none;--turn:${Math.round((v.left / v.total) * 360)}deg"><b>${Math.ceil(v.left / 1000)}</b></div>` : `<div class="count" style="animation-duration:${v.total / 1000}s;--gone:${(v.left - v.total) / 1000}s"><b data-hot="5" data-end="${c.at + v.left}">${Math.ceil(v.left / 1000)}</b></div>`}<p><b>${v.opts.die ? label : `Spiega ${esc(c.name(v.by))}`}</b>${v.face === 'uno' ? `Indovina solo ${name(v.only)}` : v.face === 'statua' ? 'Chi spiega sta immobile' : v.face === 'dentro' ? 'Indovinano tutti' : `Indovinano i ${TEAMS[v.team]}`}</p>${(holding || c.isHost) && !v.paused ? act('Pausa', { t: 'pause' }, 'tiny') : ''}</div>`
      if (v.paused) return `${board}${time}<section class="card center"><h2>In pausa</h2><p>La carta è coperta e il tempo è fermo.</p></section>${holding || c.isHost ? act('Riprendi', { t: 'pause' }, 'main big') : ''}`
      const card = v.word ? `<section class="parola team${v.team}"><h2>${esc(v.word[0])}</h2><ul>${v.word.slice(1).map((w) => `<li>${esc(w)}</li>`).join('')}</ul></section>` : ''
      if (!holding) return `${board}${time}${card || `<section class="card center"><h2>${v.face === 'dentro' || v.teams[v.team].includes(c.me) ? 'Indovina!' : 'Si gioca'}</h2><p>Ascolta ${name(v.by)}: la carta è sull’altro telefono.</p></section>`}${card ? '<p class="wait">Controlla che non dica le parole vietate.</p>' : ''}${c.isHost ? `<div class="pair">${act('Porta la carta su questo telefono', { t: 'take' }, 'quiet', 'data-confirm="La carta comparirà qui. La sta prendendo chi spiega?"')}</div>` : ''}`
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
}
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
