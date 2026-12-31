import test from 'node:test'
import assert from 'node:assert/strict'
import { GAMES } from '../src/games/index.js'
import { apply, createRoom, join, viewFor } from '../src/room.js'
import { tally } from '../src/games/perudo.js'
import { fill } from '../src/games/roulette.js'
import { CARDS, WATER, crowdOnly, drinksOnly } from '../src/data/roulette.js'
import { clean } from '../src/util.js'
import { QUESTIONS, TOPICS } from '../src/data/questions.js'

const tk = (i) => `token-token-token-${i}`
function table(n) {
  const room = createRoom({ name: 'G1', token: tk(1) })
  for (let i = 2; i <= n; i++) join(room, { name: `G${i}`, token: tk(i) })
  return room
}
const H = 'p1'
const start = (room, game, opts = {}) => apply(room, H, { room: 1, t: 'start', game, opts })
const act = (room, t, x = {}, who = H) => apply(room, who, { t, ...x })
const st = (room) => room.game.state

test('stanza: rientro, nomi doppi, permessi e token mai inviati', () => {
  const r = table(3)
  assert.equal(join(r, { name: 'G2', token: tk(2) }).id, 'p2')
  assert.equal(r.players.length, 3)
  join(r, { name: 'g1', token: tk(9) })
  assert.equal(r.players[3].name, 'g1 2')
  assert.ok(join(r, { name: 'x' }).error)
  apply(r, 'p2', { room: 1, t: 'start', game: 'perudo' })
  assert.equal(r.game, null)
  start(r, 'constructor'); assert.equal(r.game, null)
  for (const bad of [null, 1, {}, { t: 5 }, { t: 'toString' }, { room: 1, t: 'constructor' }]) apply(r, H, bad)
  assert.ok(!JSON.stringify(viewFor(r, 'p2')).includes('token-token'))
})

test('perudo: i dadi degli altri restano segreti fino al Dubito', () => {
  const r = table(3); start(r, 'perudo', { dice: 7 })
  assert.equal(viewFor(r, 'p2').game.v.mine, null)
  act(r, 'roll', {}, 'p2')
  const v = viewFor(r, 'p2').game.v
  assert.equal(v.mine.length, 7)
  assert.equal(v.all, null)
  assert.equal(viewFor(r, 'p1').game.v.mine, null)
  act(r, 'reveal'); assert.equal(st(r).phase, 'roll')
  act(r, 'rollAll'); assert.equal(st(r).phase, 'bid')
  act(r, 'reveal', {}, 'p2'); assert.equal(st(r).phase, 'bid', 'solo l’amministratore scopre')
  act(r, 'reveal'); assert.equal(Object.values(viewFor(r, 'p2').game.v.all).flat().length, 21)
})

test('perudo: conteggio con e senza jolly', () => {
  const d = { a: [1, 5, 5], b: [1, 2] }
  assert.deepEqual(tally(d, false).map((x) => x.total), [2, 3, 2, 2, 4, 2])
  assert.deepEqual(tally(d, true).map((x) => x.total), [2, 1, 0, 0, 2, 0])
})

test('perudo: palifico una volta sola, annulla, eliminazione e vittoria', () => {
  const r = table(3); start(r, 'perudo', { dice: 2 })
  const round = (t, id) => { act(r, 'rollAll'); act(r, 'reveal'); act(r, t, { id }) }
  round('lose', 'p2')
  assert.equal(st(r).palifico, true); assert.equal(st(r).starter, 'p2')
  act(r, 'undo'); assert.equal(st(r).phase, 'reveal'); assert.equal(st(r).count.p2, 2); assert.equal(st(r).palifico, false)
  act(r, 'lose', { id: 'p2' })
  round('gain', 'p2'); assert.equal(st(r).count.p2, 2)
  round('gain', 'p2'); assert.equal(st(r).count.p2, 2, 'mai oltre i dadi iniziali')
  round('lose', 'p2'); assert.equal(st(r).palifico, false)
  round('lose', 'p2'); assert.equal(st(r).starter, 'p3', 'eliminato: inizia il successivo')
  round('lose', 'p3'); assert.equal(st(r).palifico, false, 'in due niente palifico')
  round('lose', 'p3'); assert.equal(st(r).winner, 'p1')
  act(r, 'undo'); assert.equal(st(r).phase, 'reveal')
})

test('perudo: perdita a differenza e uscita di un giocatore', () => {
  const r = table(3); start(r, 'perudo', { loss: 'diff' })
  act(r, 'rollAll'); act(r, 'reveal'); act(r, 'lose', { id: 'p2', n: 3 }); assert.equal(st(r).count.p2, 2)
  act(r, 'roll'); act(r, 'roll', {}, 'p2')
  apply(r, H, { room: 1, t: 'remove', id: 'p3' })
  assert.equal(st(r).phase, 'bid')
  act(r, 'reveal'); act(r, 'lose', { id: 'p2', n: 99 }); assert.equal(st(r).winner, 'p1')
  assert.equal(r.players.length, 2)
})

test('quaquaraquà: mostra risposta, segna chi ha perso, annulla e continua', () => {
  const r = table(3); start(r, 'quaqua', { rounds: 5, limit: 3, topic: 'sport', back: true })
  const v = () => viewFor(r, 'p2').game.v
  assert.equal(v().answer, null); assert.equal(v().topic, 'sport')
  act(r, 'lose', { id: 'p2' }); assert.equal(st(r).score.p2, 0, 'prima si mostra la risposta')
  act(r, 'show', {}, 'p2'); assert.equal(st(r).phase, 'ask', 'solo l’amministratore')
  act(r, 'show'); assert.ok(v().answer.n)
  act(r, 'lose', { id: 'p2' }); assert.equal(st(r).score.p2, 1); assert.equal(st(r).round, 2); assert.equal(v().answer, null)
  act(r, 'undo'); assert.equal(st(r).score.p2, 0); assert.equal(st(r).phase, 'answer'); assert.equal(st(r).round, 1)
  act(r, 'double'); act(r, 'lose', { id: 'p3' }); assert.equal(st(r).score.p3, 2)
  act(r, 'show'); act(r, 'lose', { id: 'p3' }); assert.equal(st(r).phase, 'over', 'limite raggiunto')
  act(r, 'extend', { n: 10 })
  assert.equal(st(r).phase, 'ask'); assert.equal(st(r).score.p3, 3, 'i punti restano'); assert.equal(st(r).opts.limit, 0); assert.equal(st(r).opts.rounds, 15)
  act(r, 'extend', { n: 0 })
  for (let i = 0; i < 80; i++) { act(r, 'show'); act(r, 'lose', {}); assert.equal(st(r).phase, 'ask'); assert.equal(v().topic, 'sport') }
})

test('domande: almeno 45 per tipologia, tutte diverse e complete', () => {
  for (const t of Object.keys(TOPICS)) assert.ok(QUESTIONS.filter((q) => q[4] === t).length >= 45, t)
  assert.equal(new Set(QUESTIONS.map((q) => q[0])).size, QUESTIONS.length)
  for (const q of QUESTIONS) assert.ok(q[0].endsWith('?') && Number.isInteger(q[1]) && q[1] > 0 && q[3].length > 5, q[0])
})

test('impostore e chi sono: ognuno vede solo ciò che deve', () => {
  const r = table(5); start(r, 'impostore', { impostors: 3 })
  assert.equal(st(r).impostors.length, 2)
  for (const p of r.players) {
    const v = viewFor(r, p.id).game.v
    const bad = st(r).impostors.includes(p.id)
    assert.equal(!!v.secret.impostor, bad)
    if (bad) assert.ok(!JSON.stringify(v).includes(`"${st(r).word}"`))
    assert.equal(v.impostors, null)
  }
  start(r, 'chisono')
  const v = viewFor(r, 'p2').game.v
  assert.equal(v.who.p2, null); assert.ok(v.who.p1)
  act(r, 'solve', { id: 'p2' }); assert.ok(viewFor(r, 'p2').game.v.who.p2)
})

test('lupi: narratore escluso, ruoli segreti, fine partita', () => {
  const r = table(8); start(r, 'lupus', { medium: true })
  const roles = st(r).role
  assert.equal(roles.p1, undefined); assert.equal(Object.keys(roles).length, 7)
  assert.ok(viewFor(r, H).game.v.roles); assert.equal(viewFor(r, 'p2').game.v.roles, null)
  act(r, 'close'); assert.equal(st(r).over, false)
  for (const id of st(r).order) if (roles[id] === 'lupo') act(r, 'kill', { id })
  assert.equal(viewFor(r, H).game.v.outcome, 'villaggio')
  assert.equal(viewFor(r, 'p2').game.v.outcome, null)
  act(r, 'close'); assert.ok(viewFor(r, 'p2').game.v.roles)
})

test('roulette: nomi equi, regole a scadenza, pause e modalità', () => {
  const r = table(4); start(r, 'roulette', { turns: 0 })
  const count = {}
  let water = 0, cards = 0, sure = 0
  for (let i = 0; i < 400; i++) {
    const before = st(r).p
    act(r, 'spin')
    const s = st(r)
    count[s.p] = (count[s.p] ?? 0) + 1
    assert.notEqual(s.p, before); assert.notEqual(s.p, s.q)
    if (s.card[0] === 'pausa') water++; else { cards++; sure += s.card[2] }
    assert.ok(s.lasting.length <= 6)
    assert.ok(s.lasting.every((l) => l.left === null || l.left > 0))
  }
  assert.equal(water, 40)
  assert.deepEqual(Object.values(count), [100, 100, 100, 100])
  assert.equal(sure / cards, 0.75, 'tre carte su quattro fanno bere')
  start(r, 'roulette', { turns: 15, lasting: false, mode: 'soft' })
  for (let i = 0; i < 15; i++) { act(r, 'spin'); assert.ok(!['regola', 'pausa'].includes(st(r).card[0])) }
  act(r, 'spin'); assert.equal(st(r).over, true)
  act(r, 'extend', { n: 10 }); assert.equal(st(r).over, false); assert.equal(st(r).opts.turns, 25)
  act(r, 'spin'); assert.equal(st(r).turn, 16)
  for (const mode of ['alcol', 'soft']) for (const c of [...CARDS, WATER]) {
    const t = fill(c[1], { p: 1, q: 2, mode }, () => 'X')
    assert.ok(!/[{}]|undefined/.test(t), t)
    if (mode === 'soft' && !drinksOnly(c)) assert.ok(!/sors[oi]\b|shottin|\bbev/.test(t), t)
  }
})

test('roulette: nessuno esce troppo spesso', () => {
  for (const n of [2, 3, 4, 6, 10]) {
    const r = table(n); start(r, 'roulette', { turns: 0 })
    const names = [], types = []
    const second = Object.fromEntries(r.players.map((p) => [p.id, 0]))
    for (let i = 0; i < 600; i++) {
      act(r, 'spin')
      const s = st(r)
      names.push(s.p); types.push(s.card[0])
      if (s.card[1].includes('{q}')) second[s.q]++
    }
    for (let i = 0; i < names.length; i++) {
      assert.notEqual(names[i], names[i - 1])
      const last10 = names.slice(i, i + 10)
      for (const id of new Set(last10)) assert.ok(last10.filter((x) => x === id).length <= 5, `${n} giocatori`)
      assert.ok(!(types[i] === types[i + 1] && types[i] === types[i + 2]), 'tre carte uguali di fila')
    }
    const c = Object.values(second)
    if (n > 2) assert.ok(Math.max(...c) - Math.min(...c) <= 3, `secondo nome ${c}`)
  }
})

test('ogni schermata si disegna, in ogni fase e per ogni ruolo', () => {
  const name = (id) => `<${id}>`
  const token = (id) => `[${id}]`
  const draw = (r) => {
    for (const who of [...r.players.map((p) => p.id), 'px']) for (const ui of [{}, { hide: true, turning: true }, { open: true, spinning: true, anim: true, face: 5 }]) {
      const v = viewFor(r, who)
      const html = GAMES[v.game.id].render(v.game.v, { me: who, isHost: who === H, hostId: H, ui, name, who: token })
      assert.ok(!/undefined|NaN|\[object|\$\{|<p\d>/.test(html), html)
    }
  }
  const script = {
    perudo: [['rollAll'], ['reveal'], ['lose', { id: 'p2' }], ['rollAll'], ['reveal'], ['gain', { id: 'p2' }], ['rollAll'], ['reveal'], ['none']],
    quaqua: [['show'], ['double'], ['lose', { id: 'p2' }], ['undo'], ['lose', {}], ['show'], ['lose', { id: 'p3' }]],
    impostore: [['reveal'], ['again']], chisono: [['solve', { id: 'p2' }], ['again']],
    lupus: [['kill', { id: 'p3' }], ['time'], ...['p2', 'p4', 'p5', 'p6', 'p7'].map((id) => ['kill', { id }]), ['close']],
    roulette: [['spin'], ['swap'], ['spin'], ['pegno', { id: 'p2' }], ['pegno', { id: 'p2' }], ['pegno', { id: 'p2' }], ['stop']],
  }
  for (const [id, steps] of Object.entries(script)) {
    for (const last of [false, true]) {
      const opts = Object.fromEntries((GAMES[id].options ?? []).map((o) => [o.key, o.choices.at(last ? -1 : 0)[0]]))
      const text = GAMES[id].rules(opts)
      assert.ok(!/undefined|\$\{/.test(text))
      const r = table(8); start(r, id, opts); draw(r)
      for (const [t, x] of steps) { act(r, t, x); draw(r) }
    }
  }
})

test('sicurezza: posto dell’amministratore, ruoli dei lupi e testi dalla rete', () => {
  const r = table(6)
  assert.ok(join(r, { name: 'x', token: tk(1) }).error, 'dalla rete non si diventa amministratore')
  start(r, 'lupus', { wolves: 1, guardia: true, medium: true })
  assert.equal(viewFor(r, 'p2').game.v.present, null)
  assert.ok(!JSON.stringify(viewFor(r, 'p2')).includes(st(r).role.p3) || st(r).role.p3 === st(r).role.p2 || ['guardia', 'medium'].includes(st(r).role.p3))
  const ctx = { me: H, isHost: true, hostId: H, ui: { hide: true }, name: String, who: String }
  const html = GAMES.lupus.render(viewFor(r, H).game.v, ctx)
  assert.ok(!/Veggente|Contadino/.test(html), 'al ritorno del telefono i ruoli sono coperti')
  const bad = clean(JSON.parse('{"a":"<img src=x onerror=1>","__proto__":{"x":1},"b":["\\"onclick="]}'))
  assert.ok(!/[<>"]/.test(bad.a + bad.b[0])); assert.equal(bad.x, undefined)
  assert.equal(apply(r, 'p2', { t: 'kill', id: 'p3' }), false)
})

test('uscite: nessuno resuscita e le partite impossibili si fermano', () => {
  const remove = (r, id) => apply(r, H, { room: 1, t: 'remove', id })
  let r = table(2); start(r, 'perudo', { dice: 2 })
  for (let i = 0; i < 2; i++) { act(r, 'rollAll'); act(r, 'reveal'); act(r, 'lose', { id: 'p2' }) }
  assert.equal(st(r).phase, 'over'); remove(r, 'p2'); act(r, 'undo')
  assert.equal(st(r).count.p2, 0); assert.equal(st(r).phase, 'over')
  r = table(2); start(r, 'perudo'); act(r, 'rollAll'); remove(r, 'p2')
  assert.equal(viewFor(r, H).game.v.all, null, 'niente dadi scoperti se nessuno ha dubitato')
  r = table(7); start(r, 'lupus', { wolves: 1 })
  const wolf = st(r).order.find((id) => st(r).role[id] === 'lupo')
  remove(r, wolf); act(r, 'kill', { id: wolf }); assert.ok(st(r).dead.includes(wolf))
  act(r, 'close'); assert.equal(st(r).result, 'villaggio')
  r = table(5); start(r, 'impostore')
  st(r).impostors = ['p3']; remove(r, 'p3'); assert.equal(st(r).phase, 'reveal'); assert.ok(st(r).broken)
  remove(r, 'p2'); remove(r, 'p4'); act(r, 'again'); assert.equal(st(r).phase, 'reveal', 'in due non si ridà la parola')
  r = table(3); start(r, 'quaqua', { rounds: 5 }); act(r, 'show'); act(r, 'lose', { id: 'p2' }); act(r, 'extend', { n: 10 }); act(r, 'undo')
  assert.equal(st(r).opts.rounds, 15, 'annullare non toglie le domande aggiunte'); assert.equal(st(r).score.p2, 0)
})

test('roulette: in due niente carte da gruppo, secondo nome solo se serve', () => {
  const r = table(2); start(r, 'roulette', { turns: 0 })
  for (let i = 0; i < 300; i++) {
    act(r, 'spin'); if (i % 5 === 0) act(r, 'swap')
    assert.ok(!crowdOnly(st(r).card), st(r).card[1])
    assert.equal(!!st(r).q, st(r).card[1].includes('{q}'))
  }
  assert.ok(!drinksOnly(['', 'morra cinese, cinque vicine'])); assert.ok(drinksOnly(['', 'Cin cin!']))
})
