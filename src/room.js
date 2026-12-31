import { GAMES } from './games/index.js'
import { makeCode, makeId } from './util.js'

export const PROTOCOL = 7
const MAX_PLAYERS = 20
const cleanName = (n) => (typeof n === 'string' ? n : '').slice(0, 200).replace(/\s+/g, ' ').trim().slice(0, 16) || 'Giocatore'

function uniqueName(room, name, exceptId) {
  const base = cleanName(name)
  const taken = room.players.filter((p) => p.id !== exceptId).map((p) => p.name.toLowerCase())
  let out = base
  for (let i = 2; taken.includes(out.toLowerCase()); i++) out = `${base.slice(0, 13)} ${i}`
  return out
}
function addPlayer(room, { name, token = null, manual = false }) {
  const p = { id: `p${++room.seq}`, name: uniqueName(room, name), token, manual, online: !manual, asked: name }
  room.players.push(p)
  return p
}

export function createRoom({ name, token }) {
  const room = { code: makeCode(), rid: makeId(), seq: 0, players: [], hostId: null, game: null, used: {} }
  room.hostId = addPlayer(room, { name, token }).id
  return room
}

/** Entra o rientra: lo stesso telefono (stesso token) ritrova il proprio posto. */
export function join(room, { name, token }) {
  if (typeof token !== 'string' || token.length < 16 || token.length > 64) return { error: 'Richiesta non valida.' }
  const known = room.players.find((p) => p.token === token)
  // Il posto dell'amministratore vive solo sul suo telefono: dalla rete non si può prendere.
  if (known?.id === room.hostId) return { error: 'Questo telefono è già l’amministratore della stanza.' }
  if (known) {
    known.online = true
    // Un nome cambiato dall'amministratore resta, anche quando il telefono si ricollega.
    if (known.asked !== name) { known.name = uniqueName(room, name, known.id); known.asked = name }
    return { id: known.id }
  }
  if (room.players.length >= MAX_PLAYERS) return { error: 'La stanza è piena.' }
  return { id: addPlayer(room, { name, token }).id }
}

/** Valore valido di un'opzione. Quelle a scelta multipla sono elenchi: vuoto vuol dire tutto. */
export function optValue(o, v) {
  const ok = (x) => o.choices.some((c) => c[0] === x)
  if (!o.multi) return ok(v) ? v : o.def
  return Array.isArray(v) ? [...new Set(v)].filter(ok) : o.def
}
const roomActions = {
  addManual(room, a) {
    if (room.players.length < MAX_PLAYERS) addPlayer(room, { name: a.name, manual: true })
  },
  remove(room, a) {
    if (a.id === room.hostId) return
    room.players = room.players.filter((p) => p.id !== a.id)
    if (room.game) GAMES[room.game.id].leave?.(room.game.state, a.id, { now: Date.now() })
  },
  rename(room, a) {
    const p = room.players.find((x) => x.id === a.id)
    if (p && typeof a.name === 'string' && a.name.trim()) p.name = uniqueName(room, a.name, p.id)
  },
  moveUp(room, a) {
    const i = room.players.findIndex((p) => p.id === a.id)
    if (i > 0) [room.players[i - 1], room.players[i]] = [room.players[i], room.players[i - 1]]
  },
  start(room, a) {
    const game = Object.hasOwn(GAMES, a.game) && GAMES[a.game]
    if (!game) return
    // Nei giochi con pochi posti l'amministratore sceglie chi si siede.
    const ids = room.players.map((p) => p.id).filter((id) => !game.seats || !Array.isArray(a.players) || a.players.includes(id))
    const opts = {}
    for (const o of game.options ?? []) opts[o.key] = optValue(o, a.opts?.[o.key])
    if (startProblem(game, ids.length)) return
    room.used[game.id] ??= []
    room.deals = (room.deals ?? 0) + 1
    room.game = { id: game.id, deal: room.deals, state: game.init(ids, opts, { hostId: room.hostId, used: room.used[game.id], now: Date.now() }) }
  },
  end(room) { room.game = null },
}

export function startProblem(game, n) {
  if (n < game.min) return `Servono almeno ${game.min} giocatori`
  if (n > game.max) return `Massimo ${game.max} giocatori`
  return null
}

/** Applica un'azione e dice se era permessa. Solo l'amministratore gestisce la stanza e agisce per chi non ha telefono. */
export function apply(room, fromId, action) {
  if (!action || typeof action !== 'object' || typeof action.t !== 'string') return false
  const isHost = fromId === room.hostId
  if (action.room) {
    if (!isHost || !Object.hasOwn(roomActions, action.t)) return false
    roomActions[action.t](room, action)
    return true
  }
  if (!room.game) return false
  let pid = fromId
  if (isHost && action.as) {
    if (!room.players.some((p) => p.id === action.as && p.manual)) return false
    pid = action.as
  }
  const game = GAMES[room.game.id]
  if (!Object.hasOwn(game.actions, action.t)) return false
  if (game.hostOnly.includes(action.t) && !isHost) return false
  game.actions[action.t](room.game.state, action, { pid, isHost, used: room.used[game.id], now: Date.now() })
  return true
}

/** Mossa arrivata da un altro telefono: vale solo per la partita che quel telefono sta guardando. */
export function applyRemote(room, fromId, action) {
  if (action && !action.room && action.d !== room.game?.deal) return false
  return apply(room, fromId, action)
}

/** Ciò che un telefono può sapere: mai i token, mai i segreti degli altri. */
export function viewFor(room, pid) {
  return {
    protocol: PROTOCOL,
    code: room.code,
    rid: room.rid,
    me: pid,
    hostId: room.hostId,
    players: room.players.map(({ id, name, manual, online }) => ({ id, name, manual, online })),
    game: room.game && {
      id: room.game.id, deal: room.game.deal ?? 0,
      v: GAMES[room.game.id].view(room.game.state, pid, { isHost: pid === room.hostId, now: Date.now(), acts: (id) => id === pid || (pid === room.hostId && room.players.some((p) => p.id === id && p.manual)) }),
    },
  }
}
