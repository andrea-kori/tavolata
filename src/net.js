import { Peer } from 'peerjs'
import { PROTOCOL } from './room.js'

// Il servizio pubblico PeerJS serve solo a far incontrare i telefoni;
// poi le mosse passano direttamente da un telefono all'altro (WebRTC).
const peerId = (code) => `tavolata-v${PROTOCOL}-${code}`
const PING = 3000
const STALE = 11000

export class HostNet {
  constructor({ code, onHello, onAction, onGone, onStatus, onCodeTaken }) {
    Object.assign(this, { code, onHello, onAction, onGone, onStatus, onCodeTaken })
    this.conns = new Map()
    this.closed = false
    this.lastTick = Date.now()
    this.timer = setInterval(() => this.tick(), PING)
    this.start()
  }
  start() {
    if (this.closed) return
    clearTimeout(this.retry)
    this.onStatus('connecting')
    const peer = this.peer = new Peer(peerId(this.code))
    peer.on('open', () => this.onStatus('online'))
    peer.on('connection', (c) => this.accept(c))
    peer.on('disconnected', () => {
      if (this.closed || peer.destroyed || this.peer !== peer) return
      this.onStatus('offline')
      this.later(() => (peer.destroyed ? this.start() : peer.reconnect()))
    })
    peer.on('error', (e) => {
      if (this.closed || this.peer !== peer) return
      if (e.type === 'unavailable-id') {
        const code = this.onCodeTaken()
        if (code) this.code = code
      }
      if (peer.destroyed || e.type === 'unavailable-id') {
        this.onStatus('offline')
        peer.destroy()
        this.later(() => this.start())
      }
    })
  }
  later(fn) { clearTimeout(this.retry); this.retry = setTimeout(fn, 2500) }
  accept(c) {
    c.seen = Date.now()
    c.on('data', (m) => {
      c.seen = Date.now()
      if (!m || typeof m !== 'object') return
      if (m.t === 'hello') {
        const r = this.onHello(m)
        if (r.error) return c.send({ t: 'refused', why: r.error })
        const old = this.conns.get(r.id)
        c.pid = r.id
        this.conns.set(r.id, c)
        if (old && old !== c) old.close()
        r.done()
      } else if (m.t === 'ping') c.send({ t: 'pong' })
      else if (m.t === 'act' && this.conns.get(c.pid) === c) this.onAction(c.pid, m.a)
    })
    c.on('close', () => this.gone(c))
    c.on('error', () => this.gone(c))
  }
  gone(c) {
    if (c.pid && this.conns.get(c.pid) === c) {
      this.conns.delete(c.pid)
      this.onGone(c.pid)
    }
  }
  tick() {
    const now = Date.now()
    // Se questo telefono si era addormentato, dà a tutti il tempo di farsi risentire.
    const slept = now - this.lastTick > PING * 2
    this.lastTick = now
    for (const c of this.conns.values()) {
      if (slept) c.seen = now
      else if (now - c.seen > STALE) { this.gone(c); c.close() }
    }
  }
  send(pid, view) {
    const c = this.conns.get(pid)
    if (c?.open) c.send({ t: 'view', view })
  }
  kick(pid) {
    const c = this.conns.get(pid)
    if (!c) return
    this.conns.delete(pid)
    if (c.open) c.send({ t: 'refused', why: 'Non fai più parte di questa stanza.' })
    setTimeout(() => c.close(), 500)
  }
  wake() { if (this.peer?.disconnected && !this.peer.destroyed) this.peer.reconnect() }
  close() {
    for (const pid of [...this.conns.keys()]) this.kick(pid)
    this.closed = true
    clearInterval(this.timer)
    clearTimeout(this.retry)
    setTimeout(() => this.peer.destroy(), 700)
  }
}

export class ClientNet {
  constructor({ code, hello, onView, onRefused, onStatus }) {
    Object.assign(this, { code, hello, onView, onRefused, onStatus })
    this.closed = false
    this.start()
    this.timer = setInterval(() => this.tick(), PING)
  }
  start() {
    if (this.closed) return
    clearTimeout(this.retry)
    this.retry = null
    this.peer?.destroy()
    this.conn = null
    this.since = Date.now()
    this.onStatus('connecting')
    const peer = this.peer = new Peer()
    const again = (status) => {
      if (this.closed || this.peer !== peer || this.retry) return
      this.onStatus(status)
      this.retry = setTimeout(() => this.start(), 2500)
    }
    peer.on('open', () => {
      if (this.peer !== peer || this.conn) return
      const c = this.conn = peer.connect(peerId(this.code), { reliable: true, serialization: 'json' })
      c.on('open', () => { this.since = Date.now(); c.send({ t: 'hello', ...this.hello }) })
      c.on('data', (m) => {
        if (this.peer !== peer || this.closed) return
        this.since = Date.now()
        if (m.t === 'view') { this.onStatus('online'); this.onView(m.view) }
        if (m.t === 'refused') { this.close(); this.onRefused(m.why) }
      })
      c.on('close', () => again('offline'))
      c.on('error', () => again('offline'))
    })
    peer.on('error', (e) => {
      // A partita avviata il servizio d'incontro non serve più: conta solo il collegamento diretto.
      if (this.conn?.open) return
      again(e.type === 'peer-unavailable' ? 'notfound' : 'offline')
    })
  }
  tick() {
    if (this.conn?.open) this.conn.send({ t: 'ping' })
    if (!this.retry && Date.now() - this.since > (this.conn?.open ? STALE : 15000)) this.start()
  }
  wake() { if (!this.conn?.open || Date.now() - this.since > PING * 2) this.start() }
  act(a) {
    if (!this.conn?.open) return false
    this.conn.send({ t: 'act', a })
    return true
  }
  close() {
    this.closed = true
    clearInterval(this.timer)
    clearTimeout(this.retry)
    this.peer?.destroy()
  }
}
