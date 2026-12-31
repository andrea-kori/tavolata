import '@fontsource-variable/bricolage-grotesque/wght.css'
import '@fontsource/lilita-one/latin-400.css'
import './style.css'
import qrcode from 'qrcode-generator'
import { GAMES, GROUPS } from './games/index.js'
import { COVER, ICON } from './art.js'
import { PROTOCOL, apply, applyRemote, createRoom, join, optValue, startProblem, viewFor } from './room.js'
import { ClientNet, HostNet } from './net.js'
import { clean, esc, makeCode, makeId } from './util.js'
import { scanCode } from './scan.js'

// Se il browser blocca i dati dei siti anche solo leggere localStorage dà errore: si usa la memoria.
let blocked = false
function store(kind) {
  const memory = new Map()
  let area = null
  try { area = window[kind]; area.getItem('tavolata') } catch { area = null; blocked = true }
  return {
    get(k) {
      try { return JSON.parse((area && !memory.has(k) ? area.getItem(`tavolata.${k}`) : memory.get(k)) ?? null) } catch { return null }
    },
    set(k, v) {
      const text = JSON.stringify(v ?? null)
      if (!area) return void memory.set(k, text)
      try { v == null ? area.removeItem(`tavolata.${k}`) : area.setItem(`tavolata.${k}`, text); memory.delete(k) } catch { memory.set(k, text); blocked = true } // memoria piena: si continua senza salvare
    },
  }
}
const disk = store('localStorage')
const tab = store('sessionStorage')
/** Chiave del proprio posto, diversa per ogni stanza: chi ne ospita una non può usarla altrove. */
function seat(code) {
  const seats = disk.get('seats') ?? []
  const mine = seats.find((x) => x[0] === code) ?? [code, makeId()]
  disk.set('seats', [mine, ...seats.filter((x) => x[0] !== code)].slice(0, 12))
  return mine[1]
}
/** Ricorda a quale stanza appartiene il posto, per ritrovarlo anche se il codice cambia. */
function keepSeat(code, rid) {
  const seats = disk.get('seats') ?? []
  const mine = seats.find((x) => x[0] === code)
  if (mine && mine[2] !== rid) { mine[2] = rid; disk.set('seats', seats) }
}
function movedSeat(code, rid) {
  const seats = disk.get('seats') ?? []
  const old = seats.find((x) => x[2] === rid && x[0] !== code)
  if (old) disk.set('seats', [[code, old[1], rid], ...seats.filter((x) => x[0] !== code && x !== old)])
  return seat(code)
}
/** Una stanza si ospita da una scheda sola: due copie della stessa partita si cancellerebbero a vicenda. */
let unlock = null
function lockRoom() {
  if (!navigator.locks) return Promise.resolve(true)
  return new Promise((ok) => {
    const stop = new AbortController()
    const late = setTimeout(() => stop.abort(), 1500) // dopo una ricarica la pagina vecchia impiega un attimo a lasciare il posto
    navigator.locks.request(`tavolata-stanza-${location.pathname}`, { signal: stop.signal }, () => {
      clearTimeout(late)
      return new Promise((free) => { unlock = free; ok(true) })
    }).catch((e) => { clearTimeout(late); ok(e?.name !== 'AbortError') })
  })
}

const app = document.getElementById('app')
let mode = 'home' // home | host | client
let room = null, net = null, view = null, status = 'offline'
let everOpened = false
let ui = {}       // cosa si vede su questo telefono durante il gioco
let screen = null // schermata aperta sopra alla stanza
let options = disk.get('options') ?? {}
let installEvent = null, offlineReady = false
const hashCode = () => location.hash.slice(1).toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5)
let typedCode = hashCode()

/** Stanza salvata. Se l'app è cambiata si tengono i giocatori ma non la partita a metà. */
function savedRoom() {
  const s = disk.get('room')
  const r = s?.room
  if (!Array.isArray(r?.players) || typeof r.code !== 'string' || !r.players.some((p) => p?.id === r.hostId)) return null
  if (r.game && (!Object.hasOwn(GAMES, r.game.id) || !r.game.state)) r.game = null
  if (s && s.version !== PROTOCOL) { s.room.game = null; s.room.used = {} }
  return s
}

/* ---------- Collegamento ---------- */
let hosting = false
async function host(saved) {
  if (hosting || mode !== 'home') return
  hosting = true
  const free = await lockRoom()
  hosting = false
  if (!free) {
    tab.set('session', null)
    render()
    return toast('La stanza è già aperta in un’altra scheda: continua da lì')
  }
  mode = 'host'
  picked = null
  everOpened = !!saved
  room = saved ?? createRoom({ name: disk.get('name'), token: makeId() })
  room.rid ??= makeId()
  // Dopo un ricaricamento il telefono potrebbe essere in mano a un altro: si riparte coperti.
  if (room.game) { ui = { hide: true }; GAMES[room.game.id].resume?.(room.game.state, Date.now()) }
  room.used = { ...disk.get('used2'), ...room.used }
  // Dopo una ripresa nessuno è ancora ricollegato.
  room.players.forEach((p) => { p.online = p.id === room.hostId })
  tab.set('session', { mode })
  net = new HostNet({
    code: room.code,
    onHello(m) {
      if (room.moved && !m.sure && !room.players.some((p) => p.token === m.token)) return { ask: room.rid }
      const r = join(room, m)
      return r.error ? r : { id: r.id, done: changed }
    },
    onAction(pid, a) { if (applyRemote(room, pid, a)) changed() },
    onGone(pid) {
      const p = room.players.find((x) => x.id === pid)
      if (p) { p.online = false; changed() }
    },
    onStatus(s) { status = s; if (s === 'online') everOpened = true; render() },
    onCodeTaken(times) {
      // Se è la nostra stanza di prima si riprova per circa un minuto, poi si cambia codice tenendo la partita.
      const ours = everOpened || room.players.length > 1
      if (ours && times < 24) return null
      room.code = makeCode()
      if (ours) room.moved = true
      changed()
      if (ours) toast(`Il codice della stanza ora è ${room.code}`)
      return room.code
    },
  })
  changed()
  keepAwake()
}
function changed() {
  disk.set('room', { at: Date.now(), version: PROTOCOL, room })
  disk.set('used2', room.used)
  for (const p of room.players) if (p.id !== room.hostId && !p.manual) net.send(p.id, viewFor(room, p.id))
  if (screen?.pass && !room.players.some((p) => p.id === screen.pass)) screen = null
  receive(viewFor(room, screen?.pass && screen.ready ? screen.pass : room.hostId))
}
function enter(code) {
  mode = 'client'
  view = null
  tab.set('session', { mode, code })
  net = new ClientNet({
    code, hello: { name: disk.get('name'), token: seat(code) },
    onView(raw) {
      const v = clean(raw)
      if (!Array.isArray(v?.players) || (v.game && !Object.hasOwn(GAMES, v.game.id))) return
      if (typeof v.rid === 'string') keepSeat(code, v.rid)
      try { receive(v) } catch { view = null; render() }
    },
    onMoved: (rid) => movedSeat(code, rid),
    onRefused(why) { leave(); toast(why) },
    onStatus(s) { if (s !== status) { status = s; render() } },
  })
  render()
  keepAwake()
}
function leave() {
  net?.close()
  if (mode === 'host') { disk.set('room', null); unlock?.(); unlock = null }
  picked = null
  tab.set('session', null)
  mode = 'home'; net = room = view = screen = null; ui = {}; status = 'offline'; typedCode = ''
  history.replaceState(null, '', location.pathname + location.search)
  wake?.release().catch(() => {})
  render()
}
function send(a) {
  if (mode === 'host') {
    if (screen?.pass && !a.room) a = { ...a, as: screen.pass }
    apply(room, room.hostId, a)
    changed()
  } else if (!net.act({ ...a, d: view?.game?.deal })) toast('Collegamento interrotto, sto riprovando')
}

/* ---------- Nuovo stato ---------- */
const deals = (v) => v?.game && [v.game.id, v.game.deal, v.game.v.round ?? v.game.v.word, v.me].join()
let openAt = 0 // quando la domanda è comparsa su questo telefono
function receive(v) {
  const old = view
  view = v
  v.at = Date.now()
  if (old?.game?.v.turn !== v.game?.v.turn || old?.game?.deal !== v.game?.deal) openAt = v.at
  if (deals(old) !== deals(v)) {
    // Se il telefono è condiviso, o si rientra a partita iniziata, si parte sempre coperti.
    const shared = v.me === v.hostId && v.players.some((p) => p.manual && v.game?.v.order?.includes(p.id))
    ui = { hide: ui.hide || shared || (!old && !!v.game) }
  }
  const g = v.game && GAMES[v.game.id]
  if (g?.animate && old?.game?.id === v.game.id && old.me === v.me) {
    const an = g.animate(old.game.v, v.game.v)
    if (an) {
      const mine = ui
      mine[an.key] = true
      if (!an.quiet) navigator.vibrate?.([30, 40, 30, 40, 60])
      setTimeout(() => { mine[an.key] = false; render() }, calm() ? 50 : an.ms)
    }
  }
  const noise = old?.game?.deal === v.game?.deal && g?.sound?.(old.game.v, v.game.v, v.me, v.me === v.hostId)
  if (noise) play(noise)
  render()
}
/* ---------- Suoni e tempo ---------- */
let audio
function unlockAudio() {
  try { audio ??= new AudioContext(); if (audio.state === 'suspended') audio.resume() } catch { /* senza suoni si gioca lo stesso */ }
}
const TUNES = { buzz: [[196, 0, .28, 'square'], [147, .02, .3, 'sawtooth']], ok: [[523, 0, .12], [659, .12, .12], [784, .24, .3]], no: [[220, 0, .2, 'sawtooth'], [165, .2, .4, 'sawtooth']], tick: [[880, 0, .05]] }
function play(name) {
  if (!audio || audio.state !== 'running') return
  for (const [hz, at, long, type = 'triangle'] of TUNES[name]) {
    const o = audio.createOscillator(), v = audio.createGain(), t = audio.currentTime + at
    o.type = type; o.frequency.value = hz
    v.gain.setValueAtTime(type === 'triangle' ? .3 : .12, t)
    v.gain.exponentialRampToValueAtTime(.001, t + long)
    o.connect(v).connect(audio.destination)
    o.start(t); o.stop(t + long)
  }
}
setInterval(() => {
  // Il tempo lo decide un telefono solo, quello dell'amministratore.
  const g = mode === 'host' && room?.game
  if (g && GAMES[g.id].tick?.(g.state, Date.now())) changed()
  for (const b of app.querySelectorAll('[data-end]')) {
    const left = Math.max(0, Math.ceil((b.dataset.end - Date.now()) / 1000))
    if (b.textContent === String(left)) continue
    b.textContent = left
    b.parentElement.classList.toggle('hot', left <= (Number(b.dataset.hot) || 3))
    if (left <= (Number(b.dataset.hot) || 3) && view.game?.v.opts?.sound && (view.me === view.hostId || view.game.v.by === view.me)) play('tick')
  }
}, 100)
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/* ---------- Schermate ---------- */
const optsFor = (id) => Object.fromEntries((GAMES[id].options ?? []).map((o) => [o.key, optValue(o, options[id]?.[o.key])]))
/** Pulsanti di un'opzione. A scelta multipla: da «Tutti» il primo tocco sceglie solo quello, poi si aggiunge o si toglie. */
function optButtons(id, x, now) {
  const b = (val, lab, on) => `<button data-opt="${esc(JSON.stringify([id, x.key, val]))}" aria-pressed="${on}">${esc(lab)}</button>`
  if (!x.multi) return x.choices.map(([val, lab]) => b(val, lab, now === val)).join('')
  return b([], 'Tutti', !now.length) + x.choices.map(([val, lab]) => {
    const on = now.includes(val)
    const next = on ? now.filter((y) => y !== val) : [...now, val]
    return b(next.length === x.choices.length ? [] : next, lab, on)
  }).join('')
}
const go = (label, name, arg = '', cls = '', extra = '') => `<button class="btn ${cls}" data-go="${name}" data-arg="${esc(arg)}" ${extra}>${label}</button>`
const gameList = () => GROUPS.map(([key, title, note]) => `<h3 class="gruppo">${title}<small>${note}</small></h3><ul class="games">${Object.values(GAMES).filter((g) => g.phones === key).map((g, i) => {
  const now = view?.game?.id === g.id
  return `<li style="--i:${i}"><button class="game ${g.color}" data-go="${now && mode === 'host' ? 'resumeGame' : 'rules'}" data-arg="${g.id}"><span class="art">${COVER[g.id]}</span><b>${esc(g.name)}</b><span>${esc(g.tag)}</span><em>${now ? 'In corso, torna al gioco' : `${g.min}-${g.max} giocatori`}</em></button></li>`
}).join('')}</ul>`).join('')
const roomLink = () => `${import.meta.env.VITE_PUBLIC_URL || location.origin + location.pathname}#${view.code}`
/** Invito per chi non può inquadrare il QR. */
const invite = () => `<div class="pair inviti"><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`Vieni a giocare a Tavolata! Tocca qui per entrare nella stanza: ${roomLink()}\n\nSe hai già l’app, aprila e scrivi il codice ${view.code}`)}">${ICON.chat}Invita su WhatsApp</a>${go('Copia il link', 'copy')}</div>`
/** Per far avere l'app a qualcun altro: solo il link, senza nessuna stanza. */
const appLink = () => import.meta.env.VITE_PUBLIC_URL || location.origin + location.pathname
const APP_TEXT = 'Prova Tavolata: giochi da fare insieme con il telefono, gratis e senza scaricare niente dallo store.'
const qrSvg = (text) => { const q = qrcode(0, 'M'); q.addData(text); q.make(); return `<div class="qr">${q.createSvgTag({ scalable: true, margin: 2 })}</div>` }
const shareApp = () => `<section class="panel condividi"><h2>Condividi l’app</h2><p class="fine">Mandala a un amico: potrà installarla e usarla quando vuole.</p><div class="pair inviti"><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`${APP_TEXT} ${appLink()}`)}">${ICON.chat}Invia su WhatsApp</a>${go(navigator.share ? 'Altri modi' : 'Copia il link', 'shareApp')}</div><details><summary>Mostra il QR da inquadrare</summary><div class="ticket">${qrSvg(appLink())}</div></details></section>
`
const READY = 'Pronta anche senza rete.'
const head = (title) => `<header class="bar"><button class="icon" data-go="back" aria-label="Indietro">${ICON.back}</button><b class="title">${esc(title)}</b></header>`

function home() {
  const saved = savedRoom()
  const fresh = saved && Date.now() - saved.at < 12 * 3600e3
  const ios = /iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone
  const invited = hashCode()
  const enterForm = `<form data-form="enter" class="join"><label for="code">Hai un codice stanza?</label><div><input id="code" value="${esc(typedCode)}" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCDE"><button class="btn ${invited ? 'main' : ''}">Entra</button></div>${navigator.mediaDevices ? `<button type="button" class="btn" data-go="scan">${ICON.scan}Inquadra il QR</button>` : ''}</form>`
  return `<header class="hero"><div class="dicepair">${COVER.perudo}</div><h1>Tavolata</h1><p>I telefoni fanno da dadi e da carte. Al resto pensate voi.</p></header>
    <main><section class="panel start"><div><label for="name">Il tuo nome</label><input id="name" value="${esc(disk.get('name') ?? '')}" maxlength="16" autocomplete="nickname" placeholder="Come ti chiamano al tavolo"></div>
    ${invited ? `${enterForm}${go('Crea invece una nuova stanza', 'create', '', 'quiet')}` : `${go('Crea una stanza', 'create', '', 'main big')}${enterForm}`}
    ${fresh ? go(`Riprendi la stanza ${esc(saved.room.code)}`, 'resume') : ''}</section>
    ${blocked ? '<p class="note">Questo browser blocca i dati del sito. Puoi giocare lo stesso, ma se ricarichi la pagina perdi il tuo posto. Per evitarlo, consenti i cookie per questo sito.</p>' : ''}
    <h2 class="sect">I giochi</h2>${gameList()}
    ${shareApp()}
    ${installEvent ? go('Installa sul telefono', 'install') : ios ? '<p class="fine">Per installarla su iPhone: in Safari tocca Condividi, poi «Aggiungi alla schermata Home». Fallo prima di entrare in una stanza: l’app installata riparte da zero.</p>' : ''}<p class="fine" id="pronta">${offlineReady ? READY : ''}</p></main>`
}
/** Chi si siede nei giochi con pochi posti: all'inizio i primi della lista. */
let picked = null
const sitting = (g) => { const all = room.players.map((p) => p.id); return picked && all.length > g.min ? all.filter((id) => picked.includes(id)).slice(0, g.max) : all.slice(0, g.max) }
function rulesPage(id) {
  const g = GAMES[id]
  const playing = view?.game?.id === id
  const o = playing && view.game.v.opts ? view.game.v.opts : optsFor(id)
  const setup = mode === 'host' && !playing
  const sit = setup && g.seats ? sitting(g) : null
  const problem = setup && startProblem(g, sit?.length ?? room.players.length)
  const noPhone = setup && !g.onePhone && room.players.some((p) => p.manual)
  return `${head(g.name)}
    <main><div class="cover ${g.color}"><span class="art">${COVER[id]}</span><div><h1>${esc(g.name)}</h1><p>${esc(g.tag)}</p></div></div>
    ${setup ? `<section class="panel opts">${sit && room.players.length > g.min ? `<fieldset><legend>Chi gioca, al massimo ${g.max}</legend><div class="seg">${room.players.map((p) => `<button data-go="seat" data-arg="${id},${p.id}" aria-pressed="${sit.includes(p.id)}">${esc(p.name)}</button>`).join('')}</div></fieldset>` : ''}${(g.options ?? []).map((x) => `<fieldset><legend>${esc(x.label)}</legend><div class="seg">${optButtons(id, x, o[x.key])}</div></fieldset>`).join('')}
      ${go('Inizia la partita', 'start', id, 'main big', problem ? 'disabled' : '')}${problem ? `<p class="note">${problem}${problem.startsWith('Servono') && !(sit && room.players.length >= g.min) ? '. Aggiungili nella stanza' : ''}.</p>` : ''}${noPhone ? '<p class="fine">Chi non ha il telefono userà il tuo, con «Passa il telefono».</p>' : ''}</section>` : ''}
    <article class="card rules"><h2>Come si gioca</h2>${g.rules(o)}</article></main>`
}
function lobby() {
  const isHost = mode === 'host'
  let qr = ''
  if (isHost) {
    const q = qrcode(0, 'M')
    q.addData(roomLink())
    q.make()
    qr = `<div class="qr">${q.createSvgTag({ scalable: true, margin: 2 })}</div>`
  }
  return `<main><section class="ticket">${qr}<div><p>Codice stanza</p><p class="code">${esc(view.code)}</p><p class="fine">${isHost ? 'Gli altri inquadrano il QR con la fotocamera o scrivono il codice.' : status === 'online' ? 'Sei dentro. Tieni l’app aperta.' : 'Non sei collegato alla stanza.'}</p></div>${invite()}</section>
    ${!isHost && status !== 'online' ? '<p class="banner lost" role="status">Collegamento perso. Sto riprovando: aspetta qualche secondo prima di giocare.</p>' : ''}
    ${isHost && status !== 'online' ? '<p class="note">Senza internet gli altri telefoni non possono entrare, ma puoi giocare con questo solo telefono.</p>' : ''}
    <section class="panel"><h2>Al tavolo siete in ${view.players.length}</h2>${people(isHost)}</section>
    <h2 class="sect">${isHost ? 'Scegli il gioco' : `${esc(nameOf(view.hostId))} sceglie il gioco`}</h2>${gameList()}
    ${go(isHost ? 'Chiudi la stanza' : 'Esci dalla stanza', 'leave', '', 'quiet')}</main>`
}
const nameOf = (id) => view.players.find((p) => p.id === id)?.name ?? 'Chi è uscito'
const COLORS = ['#e2472f', '#3f7bd1', '#ffc53d', '#3fa56b', '#9a62d6', '#f0812c', '#22a7b8', '#e0619a']
/** Gettone colorato con l'iniziale e nome: ogni giocatore tiene sempre lo stesso colore. */
const who = (id) => {
  const name = nameOf(id)
  const color = COLORS[(Number(String(id).slice(1)) - 1) % COLORS.length] ?? COLORS[0]
  return `<span class="who"><i style="--p:${color}">${esc([...name][0].toUpperCase())}</i><span>${esc(name)}</span></span>`
}
let renaming = null // il giocatore di cui si sta cambiando il nome
function people(isHost) {
  return `<ul class="seats people">${view.players.map((p, i) => isHost && renaming === p.id ? `<li><form data-form="rename" class="rinomina"><input id="rename-${p.id}" value="${esc(p.name)}" maxlength="16" autocomplete="off" aria-label="Nuovo nome di ${esc(p.name)}"><button class="btn good">Salva</button><button type="button" class="icon" data-go="rename" aria-label="Annulla">×</button></form></li>` : `<li class="${p.online || p.manual ? '' : 'away'}">${who(p.id)}${p.id === view.hostId ? '<em>amministratore</em>' : p.manual ? '<em>senza telefono</em>' : p.online ? '<em class="ok">collegato</em>' : '<em class="ko">scollegato</em>'}
    ${isHost ? `<span class="tools"><button class="icon" data-go="rename" data-arg="${p.id}" aria-label="Rinomina ${esc(p.name)}">${ICON.edit}</button>${i ? `<button class="icon" data-act="${esc(JSON.stringify({ room: 1, t: 'moveUp', id: p.id }))}" aria-label="Sposta su ${esc(p.name)}">↑</button>` : ''}${p.id !== view.hostId ? `<button class="icon" data-go="remove" data-arg="${p.id}" aria-label="Rimuovi ${esc(p.name)}">×</button>` : ''}</span>` : ''}</li>`).join('')}</ul>
    ${isHost ? '<form data-form="add" class="join"><label for="extra">Aggiungi chi è senza telefono</label><div><input id="extra" maxlength="16" autocomplete="off" placeholder="Nome"><button class="btn">Aggiungi</button></div></form><p class="fine">Metti i nomi nell’ordine in cui siete seduti, con la freccia.</p>' : ''}`
}
function topbar() {
  const label = { online: 'collegato', connecting: 'collegamento…', offline: 'non collegato', notfound: 'stanza non trovata' }[status]
  return `<header class="bar"><b class="title">${view.game ? esc(GAMES[view.game.id].name) : 'La stanza'}</b><span class="room"><i class="dot ${status}"></i>${esc(view.code)}<span class="sr">${label}</span></span></header>`
}
/** Barra fissa in basso: cambiare gioco è sempre a un tocco. */
function dock() {
  const tabs = [['rules', view.game.id, ICON.rules, 'Regole']]
  if (mode === 'host') tabs.push(['games', '', ICON.swap, 'Cambia gioco'])
  tabs.push(['menu', '', ICON.people, 'Giocatori'])
  return `<nav class="dock">${tabs.map(([g, a, i, l]) => `<button data-go="${g}" data-arg="${a}">${i}<span>${l}</span></button>`).join('')}</nav>`
}
function gamePage(v, pass) {
  const g = GAMES[v.game.id]
  const manual = v.players.filter((p) => p.manual && v.game.v.order?.includes(p.id) && (!('now' in v.game.v) || v.game.v.now === p.id))
  const canPass = !pass && v.me === v.hostId && (!g.onePhone || v.game.id === 'impostore') && v.game.v.phase !== 'over' && !v.game.v.over
  const due = manual.length > 0 && canPass && 'now' in v.game.v // si sta per passare il telefono: niente carte scoperte
  const ctx = { me: v.me, isHost: !pass && v.me === v.hostId, hostId: v.hostId, ui: due ? { ...ui, hide: true } : ui, name: nameOf, who, players: v.players, at: v.at, due }
  const lost = mode === 'client' && status !== 'online' ? '<p class="banner lost" role="status">Collegamento perso: quello che vedi potrebbe essere vecchio. Sto riprovando…</p>' : ''
  const passing = canPass && manual.length ? `<section class="panel"><h3>${'now' in v.game.v ? 'Tocca a chi è senza telefono: passa il tuo a' : 'Passa il telefono a'}</h3><div class="grid">${manual.map((p) => go(`${who(p.id)}${v.game.v.wrote?.includes(p.id) ? '<small>già scritto</small>' : ''}`, 'pass', p.id, 'player')).join('')}</div></section>` : ''
  // Nei giochi a turni è la prossima cosa da fare, quindi sta in cima.
  const first = 'now' in v.game.v
  return `<main class="play">${lost}${first ? passing : ''}${g.render(v.game.v, ctx)}${first ? '' : passing}</main>`
}
function menuPage() {
  const isHost = mode === 'host'
  return `${head('Giocatori')}<main><section class="panel"><h2>Al tavolo siete in ${view.players.length}</h2>${people(isHost)}</section>
    ${isHost ? `<p class="fine">Chi entra a partita iniziata gioca dalla prossima. Per far entrare qualcuno usa il codice <b>${esc(view.code)}</b> oppure manda il link.</p>${invite()}${view.game ? go('Termina la partita e torna alla stanza', 'end') : ''}` : ''}
    ${go(isHost ? 'Chiudi la stanza' : 'Esci dalla stanza', 'leave', '', 'quiet')}</main>`
}
function passPage() {
  if (!screen.ready) return `<main class="handoff"><div class="medal">${ICON.swap}</div><h1>Passa il telefono a ${esc(nameOf(screen.pass))}</h1><p>Gli altri non guardino.</p>${go(`Sono ${esc(nameOf(screen.pass))}`, 'ready', '', 'main big')}${go('Annulla', 'back', '', 'quiet')}</main>`
  return `<header class="bar"><b class="title">${esc(nameOf(screen.pass))}</b></header>${gamePage(view, true)}<main>${go('Ho finito, copri tutto', 'back', '', 'main big')}</main>`
}
function waiting() {
  return `<main class="handoff"><div class="medal spin">${ICON.swap}</div><h1>${status === 'notfound' ? 'Non trovo questa stanza' : 'Mi collego…'}</h1><p>${status === 'notfound' ? 'Controlla il codice e che il telefono dell’amministratore sia acceso con l’app aperta. Continuo a provare.' : 'Se ci mette molto, controlla che internet funzioni. Se continua, mettetevi tutti sullo stesso wifi.'}</p>${go('Torna all’inizio', 'leave', '', 'quiet')}</main>`
}
function page() {
  if (screen?.rules) return rulesPage(screen.rules)
  if (mode === 'home') return home()
  if (!view) return waiting()
  if (view.protocol !== PROTOCOL) return '<main class="handoff"><h1>Serve la versione aggiornata</h1><p>Chiudi e riapri l’app su tutti i telefoni.</p></main>'
  if (screen?.games) return `${head('Cambia gioco')}<main>${gameList()}</main>`
  if (screen?.menu) return menuPage()
  if (screen?.pass && view.game) return passPage()
  return view.game ? topbar() + gamePage(view) + dock() : topbar() + lobby()
}
let lastKey = '', lastCover = '', composing = false, waitingRender = false
addEventListener('compositionstart', () => { composing = true })
addEventListener('compositionend', () => { composing = false; if (waitingRender) setTimeout(render) })
// Se la pagina si ridisegna mentre il dito è su un pulsante il tocco va perso: si aspetta che si alzi.
let pressing = 0
const released = () => { clearTimeout(pressing); pressing = 0; if (waitingRender && !composing) render() }
app.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('button, a, summary') || e.target.closest('.buzzer')) return
  clearTimeout(pressing)
  pressing = setTimeout(released, 700)
}, true)
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { if (pressing) { clearTimeout(pressing); pressing = setTimeout(released, 60) } }, true)
addEventListener('click', () => { clearTimeout(pressing); pressing = 0; if (waitingRender) setTimeout(() => { if (waitingRender) render() }) }, true)
/** Riconosce lo stesso pulsante dopo un ridisegno. */
const sameKey = (b) => b?.tagName === 'BUTTON' && JSON.stringify({ ...b.dataset })
function render() {
  // Mentre la tastiera compone una parola non si tocca la pagina.
  if (composing && app.contains(document.activeElement)) { waitingRender = true; return }
  if (pressing) { waitingRender = true; return }
  waitingRender = false
  const button = app.contains(document.activeElement) && sameKey(document.activeElement)
  const range = document.activeElement?.tagName === 'INPUT' ? [document.activeElement.selectionStart, document.activeElement.selectionEnd] : null
  // Ridisegna senza perdere ciò che si sta scrivendo né gli elenchi aperti.
  const typed = Object.fromEntries([...app.querySelectorAll('input[id]')].map((i) => [i.id, i.value]))
  const focus = document.activeElement?.id
  const opened = [...app.querySelectorAll('details')].map((d) => d.open)
  const g = view?.game?.v
  const key = [mode, !!view, JSON.stringify(screen), view?.game?.id, g?.phase, g?.over, g?.round, g?.turn, !!ui.spinning].join()
  const cover = [ui.open, ui.hide].map(Boolean).join()
  // Le animazioni d'ingresso partono solo quando cambia davvero qualcosa, non a ogni aggiornamento.
  const fresh = key !== lastKey
  app.className = `${fresh ? 'enter' : ''} ${cover !== lastCover ? 'uncover' : ''}`
  // Ogni gioco ha il suo tavolo.
  document.body.dataset.table = screen?.rules ?? (screen?.games ? '' : view?.game?.id ?? '')
  app.innerHTML = page()
  for (const [id, v] of Object.entries(typed)) { const i = document.getElementById(id); if (i) i.value = v }
  const f = focus && document.getElementById(focus)
  if (f && app.contains(f)) { f.focus(); if (range) f.setSelectionRange(...range) }
  else if (button) [...app.querySelectorAll('button')].find((b) => sameKey(b) === button)?.focus({ preventScroll: true })
  if (!fresh) app.querySelectorAll('details').forEach((d, i) => { d.open = opened[i] ?? false })
  else {
    const place = [mode, JSON.stringify(screen), view?.game?.id, g?.phase].join()
    if (place !== render.place) scrollTo(0, 0)
    render.place = place
    if (app.querySelector('.final')) confetti()
  }
  lastKey = key
  lastCover = cover
}
function confetti() {
  if (calm()) return
  const fx = document.getElementById('fx')
  fx.innerHTML = Array.from({ length: 60 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${COLORS[i % COLORS.length]};--x:${Math.random() * 120 - 60}px;--r:${Math.random() * 1400 - 700}deg;animation-duration:${1.8 + Math.random() * 1.8}s;animation-delay:${Math.random() * .5}s"></i>`).join('')
  clearTimeout(confetti.t)
  confetti.t = setTimeout(() => { fx.innerHTML = '' }, 4500)
}

/* ---------- Tocchi ---------- */
const running = () => view?.game && view.game.v.phase !== 'over' && !view.game.v.over
const nav = {
  async copy() {
    try { await navigator.clipboard.writeText(roomLink()); toast('Link copiato') } catch { toast(`Il codice è ${view.code}`) }
  },
  async shareApp() {
    const url = appLink()
    if (navigator.share) { try { return await navigator.share({ title: 'Tavolata', text: APP_TEXT, url }) } catch (e) { if (e.name === 'AbortError') return } }
    try { await navigator.clipboard.writeText(url); toast('Link copiato') } catch { toast(url) }
  },
  async scan() {
    const code = await scanCode()
    if (!code || mode !== 'home') return
    typedCode = code
    document.getElementById('code').value = code
    if (needName()) enter(code)
  },
  seat(arg) {
    const [game, id] = arg.split(',')
    const g = GAMES[game], now = sitting(g)
    if (!now.includes(id) && now.length >= g.max) return toast(`Al massimo ${g.max}: togli prima qualcuno`)
    picked = now.includes(id) ? now.filter((x) => x !== id) : [...now, id]
    render()
  },
  create() { if (needName()) host() },
  resume() { const s = savedRoom(); if (s) host(s.room) },
  rules(id) { screen = { rules: id, from: screen }; render() },
  games() { screen = { games: true }; render() },
  resumeGame() { screen = null; render() },
  rename(id) {
    renaming = id || null
    render()
    const i = id && document.getElementById(`rename-${id}`)
    if (i) { i.focus(); i.select() }
  },
  menu() { renaming = null; screen = { menu: true }; render() },
  back() {
    const pass = screen?.pass
    screen = screen?.from ?? null
    if (!pass) return render()
    // Il telefono torna all'amministratore con tutto coperto.
    ui = { hide: true }
    changed()
  },
  async start(id) {
    if (running() && !await ask(`La partita a ${GAMES[view.game.id].name} finisce qui. Iniziare ${GAMES[id].name}?`, 'Inizia')) return
    const away = room.players.filter((p) => !p.manual && !p.online).map((p) => p.name)
    if (away.length && !await ask(`${away.join(', ')}: telefono scollegato. Iniziare lo stesso? Puoi anche rimuovere chi manca da «Giocatori».`, 'Inizia')) return
    screen = null; ui = {}
    send({ room: 1, t: 'start', game: id, opts: optsFor(id), ...(GAMES[id].seats ? { players: sitting(GAMES[id]) } : {}) })
  },
  async end() { if (!running() || await ask('Terminare questa partita?', 'Termina')) { screen = null; send({ room: 1, t: 'end' }) } },
  async leave() { if (!view || await ask(mode === 'host' ? 'Chiudere la stanza per tutti?' : 'Uscire dalla stanza?', mode === 'host' ? 'Chiudi' : 'Esci')) leave() },
  async remove(id) {
    if (!await ask(`Rimuovere ${nameOf(id)}?`, 'Rimuovi')) return
    apply(room, room.hostId, { room: 1, t: 'remove', id })
    net.kick(id)
    changed()
  },
  pass(id) { screen = { pass: id }; ui = { hide: true }; render() },
  ready() { screen.ready = true; ui = {}; changed() },
  async install() { installEvent.prompt(); await installEvent.userChoice; installEvent = null; render() },
}
/** Domanda di conferma. */
function ask(text, yes) {
  const d = document.getElementById('ask')
  if (d.open) return Promise.resolve(false)
  d.innerHTML = `<form method="dialog"><p>${esc(text)}</p><div class="pair"><button class="btn" value="no">Annulla</button><button class="btn main" value="yes">${esc(yes)}</button></div></form>`
  d.returnValue = 'no'
  d.showModal()
  return new Promise((ok) => d.addEventListener('close', () => ok(d.returnValue === 'yes'), { once: true }))
}
function needName() {
  const n = document.getElementById('name').value.trim()
  if (!n) { toast('Scrivi prima il tuo nome'); document.getElementById('name').focus(); return false }
  disk.set('name', n)
  return true
}
// Il pulsante del quiz risponde appena lo si tocca, senza aspettare che il dito si alzi.
app.addEventListener('pointerdown', (e) => {
  unlockAudio()
  const b = e.target.closest('.buzzer')
  if (!b || b.disabled || e.button) return
  b.classList.add('down')
  navigator.vibrate?.(60)
  send({ ...JSON.parse(b.dataset.act), ms: Date.now() - openAt })
})
app.addEventListener('click', async (e) => {
  unlockAudio()
  const b = e.target.closest('button')
  if (!b || b.disabled) return
  const d = b.dataset
  if (d.confirm && !await ask(d.confirm, 'Sì')) return
  if (d.go) nav[d.go](d.arg)
  else if (d.act) {
    const a = JSON.parse(d.act)
    // Chi tocca questi pulsanti sta per guardare la propria carta.
    if (!a.room && ['roll', 'start', 'pause', 'take', 'peek'].includes(a.t)) ui.hide = false
    if (a.t === 'buzz') a.ms = Date.now() - openAt
    send(a)
  } else if (d.ui) { Object.assign(ui, JSON.parse(d.ui)); render(); app.querySelector('.scelte')?.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }) }
  else if (d.opt) {
    const [id, key, val] = JSON.parse(d.opt)
    options = { ...options, [id]: { ...options[id], [key]: val } }
    disk.set('options', options)
    render()
  }
})
app.addEventListener('submit', (e) => {
  e.preventDefault()
  if (e.target.dataset.form === 'enter') {
    const code = document.getElementById('code').value.toUpperCase().replace(/[^A-Z]/g, '')
    if (!needName()) return
    if (code.length !== 5) return toast('Il codice ha 5 lettere')
    enter(code)
  } else if (e.target.dataset.form === 'rename') {
    const name = e.target.querySelector('input').value.trim()
    if (!name) return toast('Scrivi un nome')
    const id = renaming
    renaming = null
    if (id === view.hostId) disk.set('name', name)
    send({ room: 1, t: 'rename', id, name })
  } else if (e.target.dataset.form === 'game') {
    const text = e.target.querySelector('input').value.trim()
    if (!/[\p{L}\p{N}]/u.test(text)) return toast(text ? 'Serve almeno una lettera o un numero' : 'Scrivi un personaggio')
    document.activeElement?.blur()
    ui.draft = null
    send({ t: e.target.dataset.t, text })
  } else {
    const i = document.getElementById('extra')
    const name = i.value.trim()
    if (!name) return
    i.value = ''
    send({ room: 1, t: 'addManual', name })
  }
})
let toastTimer
function toast(text) {
  const t = document.getElementById('toast')
  t.textContent = text
  t.classList.add('on')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => t.classList.remove('on'), 3500)
}

/* ---------- Telefono ---------- */
let wake
async function keepAwake() {
  if (mode === 'home' || document.hidden) return
  try { wake = await navigator.wakeLock?.request('screen') } catch { /* risparmio energetico attivo */ }
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    // Chi riprende in mano il telefono non deve trovare dadi o carte scoperti.
    if (view?.game) {
      // Ciò che si stava scrivendo in segreto si mette da parte e ricompare solo se lo si chiede.
      const secret = app.querySelector('[data-form="game"] input')
      if (secret?.value) { ui.draft = secret.value; secret.value = ''; secret.blur() }
      Object.assign(ui, { open: false, hide: true, mine: false, writing: false })
      render()
    }
  } else { net?.wake(); keepAwake() }
})
addEventListener('online', () => net?.wake())
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvent = e; if (mode === 'home') render() })
addEventListener('hashchange', () => { if (mode === 'home') { typedCode = hashCode(); app.innerHTML = ''; render() } })
if (import.meta.env.PROD) {
  try {
    offlineReady = !!navigator.serviceWorker?.controller
    navigator.serviceWorker?.register('./sw.js').then(() => navigator.serviceWorker.ready).then(() => { offlineReady = true; const p = document.getElementById('pronta'); if (p) p.textContent = READY }).catch(() => {})
  } catch { /* bloccato insieme ai dati del sito */ }
}

const session = tab.get('session')
const kept = savedRoom()
if (session?.mode === 'host' && kept) host(kept.room)
else if (session?.mode === 'client' && session.code) enter(session.code)
else render()
