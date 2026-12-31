import { GAMES } from './games/index.js'
import { makeCode } from './util.js'

export const PROTOCOL = 1
const MAX_PLAYERS = 20
const cleanName = (n) => String(n ?? '').replace(/\s+/g, ' ').trim().slice(0, 16) || 'Giocatore'

function uniqueName(room, name, exceptId) {
  const base = cleanName(name)
  const taken = room.players.filter((p) => p.id !== exceptId).map((p) => p.name.toLowerCase())
  let out = base
  for (let i = 2; taken.includes(out.toLowerCase()); i++) out = `${base.slice(0, 13)} ${i}`
  return out
}
function addPlayer(room, { name, token = null, manual = false }) {
  const p = { id: `p${++room.seq}`, name: uniqueName(room, name), token, manual, online: !manual }
  room.players.push(p)
  return p
}

export function createRoom({ name, token }) {
  const room = { code: makeCode(), seq: 0, players: [], hostId: null, game: null, used: {} }
  room.hostId = addPlayer(room, { name, token }).id
  return room
}

/** Entra o rientra: lo stesso telefono (stesso token) ritrova il proprio posto. */
export function join(room, { name, token }) {
  if (typeof token !== 'string' || token.length < 16 || token.length > 64) return { error: 'Richiesta non valida.' }
  const known = room.players.find((p) => p.token === token)
  if (known) {
    known.online = true
    known.name = uniqueName(room, name, known.id)
    return { id: known.id }
  }
  if (room.players.length >= MAX_PLAYERS) return { error: 'La stanza è piena.' }
  return { id: addPlayer(room, { name, token }).id }
}

const roomActions = {
  addManual(room, a) {
    if (room.players.length < MAX_PLAYERS) addPlayer(room, { name: a.name, manual: true })
  },
  remove(room, a) {
    if (a.id === room.hostId) return
    room.players = room.players.filter((p) => p.id !== a.id)
    if (room.game) GAMES[room.game.id].leave?.(room.game.state, a.id)
  },
  moveUp(room, a) {
    const i = room.players.findIndex((p) => p.id === a.id)
    if (i > 0) [room.players[i - 1], room.players[i]] = [room.players[i], room.players[i - 1]]
  },
  start(room, a) {
    const game = Object.hasOwn(GAMES, a.game) && GAMES[a.game]
    if (!game) return
    const ids = room.players.map((p) => p.id)
    if (startProblem(game, ids.length)) return
    const opts = {}
    for (const o of game.options ?? []) {
      const v = a.opts?.[o.key]
      opts[o.key] = o.choices.some((c) => c[0] === v) ? v : o.def
    }
    room.used[game.id] ??= []
    room.game = { id: game.id, state: game.init(ids, opts, { hostId: room.hostId, used: room.used[game.id] }) }
  },
  end(room) { room.game = null },
}

export function startProblem(game, n) {
  if (n < game.min) return `Servono almeno ${game.min} giocatori`
  if (n > game.max) return `Massimo ${game.max} giocatori`
  return null
}

/** Applica un'azione. Solo l'amministratore gestisce la stanza e agisce per chi non ha telefono. */
export function apply(room, fromId, action) {
  if (!action || typeof action !== 'object' || typeof action.t !== 'string') return
  const isHost = fromId === room.hostId
  if (action.room) {
    if (isHost && Object.hasOwn(roomActions, action.t)) roomActions[action.t](room, action)
    return
  }
  if (!room.game) return
  let pid = fromId
  if (isHost && action.as) {
    if (!room.players.some((p) => p.id === action.as && p.manual)) return
    pid = action.as
  }
  const game = GAMES[room.game.id]
  if (!Object.hasOwn(game.actions, action.t)) return
  if (game.hostOnly.includes(action.t) && !isHost) return
  game.actions[action.t](room.game.state, action, { pid, isHost, used: room.used[game.id] })
}

/** Ciò che un telefono può sapere: mai i token, mai i segreti degli altri. */
export function viewFor(room, pid) {
  return {
    protocol: PROTOCOL,
    code: room.code,
    me: pid,
    hostId: room.hostId,
    players: room.players.map(({ id, name, manual, online }) => ({ id, name, manual, online })),
    game: room.game && {
      id: room.game.id,
      v: GAMES[room.game.id].view(room.game.state, pid, { isHost: pid === room.hostId }),
    },
  }
}
