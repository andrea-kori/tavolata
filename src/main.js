import '@fontsource-variable/bricolage-grotesque/wght.css'
import './style.css'
import qrcode from 'qrcode-generator'
import { GAMES } from './games/index.js'
import { PROTOCOL, apply, createRoom, join, startProblem, viewFor } from './room.js'
import { ClientNet, HostNet } from './net.js'
import { esc, makeCode } from './util.js'

// Se il browser blocca i dati dei siti anche solo leggere localStorage dà errore: si usa la memoria.
let blocked = false
function store(kind) {
  const memory = new Map()
  let area = null
  try { area = window[kind]; area.getItem('tavolata') } catch { area = null; blocked = true }
  return {
    get(k) {
      try { return JSON.parse((area ? area.getItem(`tavolata.${k}`) : memory.get(k)) ?? null) } catch { return null }
    },
    set(k, v) {
      const text = JSON.stringify(v ?? null)
      if (!area) return void memory.set(k, text)
      try { v == null ? area.removeItem(`tavolata.${k}`) : area.setItem(`tavolata.${k}`, text) } catch { /* memoria piena */ }
    },
  }
}
const disk = store('localStorage')
const tab = store('sessionStorage')
const token = disk.get('token') ?? Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')
disk.set('token', token)

const app = document.getElementById('app')
let mode = 'home' // home | host | client
let room = null, net = null, view = null, status = 'offline'
let everOpened = false
let ui = {}       // cosa si vede su questo telefono durante il gioco
let screen = null // schermata aperta sopra alla stanza
let options = disk.get('options') ?? {}
let installEvent = null
const hashCode = () => location.hash.slice(1).toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5)
let typedCode = hashCode()

/* ---------- Collegamento ---------- */
function host(saved) {
  mode = 'host'
  everOpened = !!saved
  room = saved ?? createRoom({ name: disk.get('name'), token })
  room.used = { ...disk.get('used'), ...room.used }
  // Dopo una ripresa nessuno è ancora ricollegato.
  room.players.forEach((p) => { p.online = p.id === room.hostId })
  tab.set('session', { mode })
  net = new HostNet({
    code: room.code,
    onHello(m) {
      const r = join(room, m)
      return r.error ? r : { id: r.id, done: changed }
    },
    onAction(pid, a) { apply(room, pid, a); changed() },
    onGone(pid) {
      const p = room.players.find((x) => x.id === pid)
      if (p) { p.online = false; changed() }
    },
    onStatus(s) { status = s; if (s === 'online') everOpened = true; render() },
    onCodeTaken() {
      if (everOpened || room.players.length > 1) return null // è la nostra stanza di prima: si riprova
      room.code = makeCode()
      changed()
      return room.code
    },
  })
  changed()
  keepAwake()
}
function changed() {
  disk.set('room', { at: Date.now(), room })
  disk.set('used', room.used)
  for (const p of room.players) if (p.id !== room.hostId && !p.manual) net.send(p.id, viewFor(room, p.id))
  if (screen?.pass && !room.players.some((p) => p.id === screen.pass)) screen = null
  receive(viewFor(room, screen?.pass && screen.ready ? screen.pass : room.hostId))
}
function enter(code) {
  mode = 'client'
  view = null
  tab.set('session', { mode, code })
  net = new ClientNet({
    code, hello: { name: disk.get('name'), token },
    onView: receive,
    onRefused(why) { leave(); toast(why) },
    onStatus(s) { if (s !== status) { status = s; render() } },
  })
  render()
  keepAwake()
}
function leave() {
  net?.close()
  if (mode === 'host') disk.set('room', null)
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
  } else if (!net.act(a)) toast('Collegamento interrotto, sto riprovando')
}

/* ---------- Nuovo stato ---------- */
const deals = (v) => v?.game && [v.game.id, v.game.v.round ?? v.game.v.word, v.me].join()
function receive(v) {
  const old = view
  view = v
  if (deals(old) !== deals(v)) ui = { hide: ui.hide }
  const g = v.game && GAMES[v.game.id]
  if (g?.animate && old?.game?.id === v.game.id && old.me === v.me) {
    const an = g.animate(old.game.v, v.game.v)
    if (an) {
      const mine = ui
      mine[an.key] = true
      navigator.vibrate?.([30, 40, 30, 40, 60])
      setTimeout(() => { mine[an.key] = false; render() }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 50 : an.ms)
    }
  }
  render()
}

/* ---------- Schermate ---------- */
const optsFor = (id) => Object.fromEntries((GAMES[id].options ?? []).map((o) => {
  const v = options[id]?.[o.key]
  return [o.key, o.choices.some((c) => c[0] === v) ? v : o.def]
}))
const go = (label, name, arg = '', cls = '', extra = '') => `<button class="btn ${cls}" data-go="${name}" data-arg="${esc(arg)}" ${extra}>${label}</button>`
const gameList = () => `<ul class="games">${Object.values(GAMES).map((g) => `<li><button class="game ${g.color}" data-go="rules" data-arg="${g.id}"><b>${esc(g.name)}</b><span>${esc(g.tag)}</span><em>${g.min}-${g.max} giocatori${g.onePhone ? ', basta un telefono' : ''}</em></button></li>`).join('')}</ul>`

function home() {
  const saved = disk.get('room')
  const fresh = saved && Date.now() - saved.at < 12 * 3600e3
  const ios = /iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone
  const invited = hashCode()
  const enterForm = `<form data-form="enter" class="join"><label for="code">Codice della stanza</label><div><input id="code" value="${esc(typedCode)}" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCDE"><button class="btn ${invited ? 'main' : ''}">Entra</button></div></form>`
  return `<header class="hero"><h1>Tavolata</h1><p>I telefoni fanno da dadi e da carte. Al resto pensate voi.</p></header>
    <main><div class="field"><label for="name">Il tuo nome</label><input id="name" value="${esc(disk.get('name') ?? '')}" maxlength="16" autocomplete="nickname" placeholder="Come ti chiamano al tavolo"></div>
    ${invited ? `${enterForm}${go('Crea invece una nuova stanza', 'create', '', 'quiet')}` : `${go('Crea una stanza', 'create', '', 'main big')}${enterForm}`}
    ${fresh ? go(`Riprendi la stanza ${esc(saved.room.code)}`, 'resume', '', '') : ''}
    ${blocked ? '<p class="note">Questo browser blocca i dati del sito. Puoi giocare lo stesso, ma se ricarichi la pagina perdi il tuo posto. Per evitarlo, consenti i cookie per questo sito.</p>' : ''}
    <h2 class="sect">I giochi</h2>${gameList()}
    ${installEvent ? go('Installa sul telefono', 'install', '', 'quiet') : ios ? '<p class="fine">Per installarla su iPhone: in Safari tocca Condividi, poi «Aggiungi alla schermata Home».</p>' : ''}</main>`
}
function rulesPage(id) {
  const g = GAMES[id]
  const o = view?.game?.id === id && view.game.v.opts ? view.game.v.opts : optsFor(id)
  const isHost = mode === 'host' && !view.game
  const problem = isHost && startProblem(g, room.players.length)
  const noPhone = isHost && !g.onePhone && room.players.some((p) => p.manual)
  return `<header class="bar"><button class="icon" data-go="back" aria-label="Indietro">←</button><b>${esc(g.name)}</b></header>
    <main>${isHost ? `<section class="opts">${(g.options ?? []).map((x) => `<fieldset><legend>${esc(x.label)}</legend><div class="seg">${x.choices.map(([val, lab]) => `<button data-opt="${esc(JSON.stringify([id, x.key, val]))}" aria-pressed="${o[x.key] === val}">${esc(lab)}</button>`).join('')}</div></fieldset>`).join('')}
      ${go('Inizia la partita', 'start', id, 'main big', problem ? 'disabled' : '')}${problem ? `<p class="note">${problem}</p>` : ''}${noPhone ? '<p class="fine">Chi non ha il telefono userà il tuo, con «Passa il telefono».</p>' : ''}</section>` : ''}
    <article class="card rules"><h2>Come si gioca</h2>${g.rules(o)}</article></main>`
}
function lobby() {
  const isHost = mode === 'host'
  const base = import.meta.env.VITE_PUBLIC_URL || location.origin + location.pathname
  let qr = ''
  if (isHost) {
    const q = qrcode(0, 'M')
    q.addData(`${base}#${view.code}`)
    q.make()
    qr = `<div class="qr">${q.createSvgTag({ scalable: true, margin: 2 })}</div>`
  }
  return `<main><section class="card ticket">${qr}<div><p class="kicker">Codice stanza</p><p class="code">${esc(view.code)}</p><p class="fine">${isHost ? 'Gli altri inquadrano il QR con la fotocamera, oppure scrivono il codice.' : 'Sei dentro. Tieni l’app aperta.'}</p></div></section>
    ${isHost && status !== 'online' ? '<p class="note">Senza internet gli altri telefoni non possono entrare, ma puoi giocare con questo solo telefono.</p>' : ''}
    <h2 class="sect">Al tavolo (${view.players.length})</h2>${people(isHost)}
    <h2 class="sect">${isHost ? 'Scegli il gioco' : `${esc(nameOf(view.hostId))} sceglie il gioco`}</h2>${gameList()}</main>`
}
const nameOf = (id) => view.players.find((p) => p.id === id)?.name ?? 'Chi è uscito'
function people(isHost) {
  return `<ul class="seats people">${view.players.map((p, i) => `<li class="${p.online || p.manual ? '' : 'away'}"><span>${esc(p.name)}${p.id === view.hostId ? ' <em>amministratore</em>' : p.manual ? ' <em>senza telefono</em>' : p.online ? '' : ' <em>scollegato</em>'}</span>
    ${isHost ? `<span class="tools">${i ? `<button class="icon" data-act="${esc(JSON.stringify({ room: 1, t: 'moveUp', id: p.id }))}" aria-label="Sposta su ${esc(p.name)}">↑</button>` : ''}${p.id !== view.hostId ? `<button class="icon" data-go="remove" data-arg="${p.id}" aria-label="Rimuovi ${esc(p.name)}">×</button>` : ''}</span>` : ''}</li>`).join('')}</ul>
    ${isHost ? '<p class="fine">Metti i nomi nell’ordine in cui siete seduti: conta per i turni.</p><form data-form="add" class="join"><label for="extra">Aggiungi chi è senza telefono</label><div><input id="extra" maxlength="16" autocomplete="off" placeholder="Nome"><button class="btn">Aggiungi</button></div></form>' : ''}`
}
function topbar() {
  const label = { online: 'collegato', connecting: 'collegamento…', offline: 'non collegato', notfound: 'stanza non trovata' }[status]
  return `<header class="bar"><span class="room"><i class="dot ${status}"></i><b>${esc(view.code)}</b><span class="fine">${label}</span></span>
    ${view.game ? go('Regole', 'rules', view.game.id, 'tiny') : ''}${go('Menu', 'menu', '', 'tiny')}</header>`
}
function gamePage(v, pass) {
  const g = GAMES[v.game.id]
  const ctx = { me: v.me, isHost: !pass && v.me === v.hostId, hostId: v.hostId, ui, name: nameOf }
  const manual = v.players.filter((p) => p.manual && v.game.v.order?.includes(p.id))
  const canPass = ctx.isHost && !g.onePhone || (ctx.isHost && v.game.id === 'impostore')
  return `<main class="play ${g.color}">${g.render(v.game.v, ctx)}
    ${canPass && manual.length ? `<section class="admin"><h3>Passa il telefono a</h3><div class="grid">${manual.map((p) => go(esc(p.name), 'pass', p.id)).join('')}</div></section>` : ''}</main>`
}
function menuPage() {
  const isHost = mode === 'host'
  return `<header class="bar"><button class="icon" data-go="back" aria-label="Indietro">←</button><b>Menu</b></header><main>
    ${isHost && view.game ? go('Cambia gioco', 'end', '', 'main') : ''}
    ${isHost ? `<h2 class="sect">Giocatori</h2>${people(true)}<p class="fine">Chi entra a partita iniziata gioca dalla prossima.</p>` : ''}
    ${go(isHost ? 'Chiudi la stanza' : 'Esci dalla stanza', 'leave', '', 'quiet')}</main>`
}
function passPage() {
  const name = esc(nameOf(screen.pass))
  if (!screen.ready) return `<main class="handoff"><h1>Passa il telefono a ${name}</h1><p>Gli altri non guardino.</p>${go(`Sono ${name}`, 'ready', '', 'main big')}${go('Annulla', 'back', '', 'quiet')}</main>`
  return `<header class="bar"><b>${name}</b></header>${gamePage(view, true)}<main>${go('Ho finito, copri tutto', 'back', '', 'main')}</main>`
}
function waiting() {
  return `<main class="handoff"><h1>${status === 'notfound' ? 'Non trovo questa stanza' : 'Mi collego…'}</h1><p>${status === 'notfound' ? 'Controlla il codice e che il telefono dell’amministratore sia acceso con l’app aperta. Continuo a provare.' : 'Se ci mette molto, controlla di essere sullo stesso wifi degli altri.'}</p>${go('Torna all’inizio', 'leave', '', 'quiet')}</main>`
}
function page() {
  if (screen?.rules) return rulesPage(screen.rules)
  if (mode === 'home') return home()
  if (!view) return waiting()
  if (view.protocol !== PROTOCOL) return '<main class="handoff"><h1>Serve la versione aggiornata</h1><p>Chiudi e riapri l’app su tutti i telefoni.</p></main>'
  if (screen?.menu) return menuPage()
  if (screen?.pass && view.game) return passPage()
  return topbar() + (view.game ? gamePage(view) : lobby())
}
let lastKey = ''
function render() {
  // Ridisegna senza perdere ciò che si sta scrivendo né gli elenchi aperti.
  const typed = Object.fromEntries([...app.querySelectorAll('input[id]')].map((i) => [i.id, i.value]))
  const focus = document.activeElement?.id
  const opened = [...app.querySelectorAll('details')].map((d) => d.open)
  app.innerHTML = page()
  for (const [id, v] of Object.entries(typed)) { const i = document.getElementById(id); if (i) i.value = v }
  const f = focus && document.getElementById(focus)
  if (f && app.contains(f)) f.focus()
  const key = [mode, JSON.stringify(screen), view?.game?.id, view?.game?.v.phase].join()
  if (key === lastKey) app.querySelectorAll('details').forEach((d, i) => { d.open = opened[i] ?? false })
  else { lastKey = key; scrollTo(0, 0) }
}

/* ---------- Tocchi ---------- */
const nav = {
  create() { if (needName()) host() },
  resume() { const s = disk.get('room'); if (s) host(s.room) },
  rules(id) { screen = { rules: id, from: screen }; render() },
  menu() { screen = { menu: true }; render() },
  back() { const pass = screen?.pass; screen = screen?.from ?? null; if (pass) { ui = {}; changed() } else render() },
  start(id) { screen = null; ui = {}; send({ room: 1, t: 'start', game: id, opts: optsFor(id) }) },
  end() { if (confirm('Chiudere questa partita e scegliere un altro gioco?')) { screen = null; send({ room: 1, t: 'end' }) } },
  leave() { if (!view || confirm(mode === 'host' ? 'Chiudere la stanza per tutti?' : 'Uscire dalla stanza?')) leave() },
  remove(id) {
    if (!confirm(`Rimuovere ${nameOf(id)}?`)) return
    apply(room, room.hostId, { room: 1, t: 'remove', id })
    net.kick(id)
    changed()
  },
  pass(id) { screen = { pass: id }; ui = {}; render() },
  ready() { screen.ready = true; ui = {}; changed() },
  async install() { installEvent.prompt(); await installEvent.userChoice; installEvent = null; render() },
}
function needName() {
  const n = document.getElementById('name').value.trim()
  if (!n) { toast('Scrivi prima il tuo nome'); document.getElementById('name').focus(); return false }
  disk.set('name', n)
  return true
}
app.addEventListener('click', (e) => {
  const b = e.target.closest('button')
  if (!b || b.disabled) return
  const d = b.dataset
  if (d.confirm && !confirm(d.confirm)) return
  if (d.go) nav[d.go](d.arg)
  else if (d.act) send(JSON.parse(d.act))
  else if (d.ui) { Object.assign(ui, JSON.parse(d.ui)); render() }
  else if (d.opt) {
    const [id, key, val] = JSON.parse(d.opt)
    options = { ...options, [id]: { ...options[id], [key]: val } }
    disk.set('options', options)
    const y = scrollY
    render()
    scrollTo(0, y)
  }
})
app.addEventListener('submit', (e) => {
  e.preventDefault()
  if (e.target.dataset.form === 'enter') {
    const code = document.getElementById('code').value.toUpperCase().replace(/[^A-Z]/g, '')
    if (!needName()) return
    if (code.length !== 5) return toast('Il codice ha 5 lettere')
    enter(code)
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
    // Chi riprende in mano il telefono non deve trovare la carta scoperta.
    if (ui.open) { ui.open = false; render() }
  } else { net?.wake(); keepAwake() }
})
addEventListener('online', () => net?.wake())
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvent = e; if (mode === 'home') render() })
addEventListener('hashchange', () => { if (mode === 'home') { typedCode = hashCode(); app.innerHTML = ''; render() } })
if (import.meta.env.PROD) {
  try { navigator.serviceWorker?.register('./sw.js').catch(() => {}) } catch { /* bloccato insieme ai dati del sito */ }
}

const session = tab.get('session')
const savedRoom = disk.get('room')
if (session?.mode === 'host' && savedRoom) host(savedRoom.room)
else if (session?.mode === 'client' && session.code) enter(session.code)
else render()
