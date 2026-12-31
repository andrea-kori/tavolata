import test from 'node:test'
import assert from 'node:assert/strict'
import { GAMES, GROUPS } from '../src/games/index.js'
import { count } from '../src/games/squadre.js'
import { KINDS as MIME_KINDS, MIMES } from '../src/data/mimo.js'
import { WORDS } from '../src/data/parole.js'
import { lineAt } from '../src/games/forza4.js'
import { cocci, countHand, prime, takes } from '../src/games/scopa.js'
import { best } from '../src/games/briscola.js'
import { codeFrom } from '../src/scan.js'
import { apply, applyRemote, createRoom, join, startProblem, viewFor } from '../src/room.js'
import { tally } from '../src/games/perudo.js'
import { fill } from '../src/games/roulette.js'
import { CARDS, WATER, crowdOnly, drinksOnly } from '../src/data/roulette.js'
import { clean } from '../src/util.js'
import { QUESTIONS, TOPICS } from '../src/data/questions.js'
import { CULTURE, SUBJECTS } from '../src/data/culture.js'
import { KINDS, PUZZLES } from '../src/data/logic.js'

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
      const html = GAMES[v.game.id].render(v.game.v, { me: who, isHost: who === H, hostId: H, ui, name, who: token, players: v.players, at: 0 })
      assert.ok(!/undefined|NaN|\[object|\$\{|<p\d>/.test(html), html)
    }
  }
  const choose = (r) => { const s = st(r); if (s.face === 'uno') act(r, 'only', { id: s.teams[s.team].find((id) => id !== s.by) }) }
  const timeUp = (r) => GAMES[r.game.id].tick(st(r), st(r).deadline)
  const playAll = (r) => {
    for (let i = 0; i < 40 && st(r).phase === 'play'; i++) {
      const s = st(r), id = s.order[s.at], card = s.hands[id][0]
      act(r, 'play', { card, take: r.game.id === 'scopa' ? takes(card, s.table, s.opts.ace)[0] : undefined }, id)
      if (i % 9 === 0) draw(r)
    }
  }
  const phases = { perudo: 'roll reveal', mimo: 'teams ready play recap over', parole: 'teams ready play recap over', genio: 'ask reveal', cultura: 'ask reveal', scopa: 'play count', briscola: 'play count', forza4: 'play', tris: 'play' }
  const script = {
    perudo: [['rollAll'], ['reveal'], ['lose', { id: 'p2' }], ['rollAll'], ['reveal'], ['gain', { id: 'p2' }], ['rollAll'], ['reveal'], ['none']],
    quaqua: [['show'], ['double'], ['lose', { id: 'p2' }], ['undo'], ['lose', {}], ['show'], ['lose', { id: 'p3' }]],
    mimo: [['go'], ['roll'], choose, ['start'], ['pause'], ['pause'], timeUp, ['next'], ['end']],
    parole: [['go'], ['roll'], choose, ['start'], ['pause'], ['pause'], timeUp, ['end']],
    impostore: [['reveal'], ['again']], chisono: [['solve', { id: 'p2' }], ['again']],
    genio: [['reveal'], ['next'], ['skip'], ['extend', { n: 10 }]],
    forza4: [['move', { i: 3, n: 0 }], ['undo'], ['move', { i: 3, n: 0 }]], tris: [['move', { i: 4, n: 0 }]], scopa: [playAll], briscola: [playAll],
    cultura: [['reveal'], ['next'], ['skip'], ['extend', { n: 0 }]],
    roulette: [['spin'], ['swap'], ['spin'], ['pegno', { id: 'p2' }], ['pegno', { id: 'p2' }], ['pegno', { id: 'p2' }], ['stop']],
  }
  for (const [id, steps] of Object.entries(script)) {
    for (const last of [false, true]) {
      const opts = Object.fromEntries((GAMES[id].options ?? []).map((o) => [o.key, o.multi ? (last ? [o.choices[0][0]] : []) : o.choices.at(last ? -1 : 0)[0]]))
      const text = GAMES[id].rules(opts)
      assert.ok(!/undefined|\$\{/.test(text))
      const r = table(GAMES[id].seats ? 4 : 8); start(r, id, opts); draw(r)
      const seen = new Set([st(r).phase])
      for (const step of steps) { if (typeof step === 'function') step(r); else act(r, ...step); seen.add(st(r).phase); draw(r) }
      for (const p of phases[id]?.split(' ') ?? []) assert.ok(seen.has(p), `${id}: la fase ${p} non è stata disegnata`)
    }
  }
})

test('sicurezza: posto dell’amministratore, azioni riservate e testi dalla rete', () => {
  const r = table(6)
  assert.ok(join(r, { name: 'x', token: tk(1) }).error, 'dalla rete non si diventa amministratore')
  start(r, 'quaqua')
  const bad = clean(JSON.parse('{"a":"<img src=x onerror=1>","__proto__":{"x":1},"b":["\\"onclick="]}'))
  assert.ok(!/[<>"]/.test(bad.a + bad.b[0])); assert.equal(bad.x, undefined)
  assert.equal(apply(r, 'p2', { t: 'show' }), false)
})

test('uscite: nessuno resuscita e le partite impossibili si fermano', () => {
  const remove = (r, id) => apply(r, H, { room: 1, t: 'remove', id })
  let r = table(2); start(r, 'perudo', { dice: 2 })
  for (let i = 0; i < 2; i++) { act(r, 'rollAll'); act(r, 'reveal'); act(r, 'lose', { id: 'p2' }) }
  assert.equal(st(r).phase, 'over'); remove(r, 'p2'); act(r, 'undo')
  assert.equal(st(r).count.p2, 0); assert.equal(st(r).phase, 'over')
  r = table(2); start(r, 'perudo'); act(r, 'rollAll'); remove(r, 'p2')
  assert.equal(viewFor(r, H).game.v.all, null, 'niente dadi scoperti se nessuno ha dubitato')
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

/* ---------- Quiz con il pulsante ---------- */
const tick = (r, now) => GAMES[r.game.id].tick(st(r), now)
/** Prenota e fa passare l'attesa in cui si confrontano i tempi. */
function buzz(r, who) { act(r, 'buzz', { turn: st(r).turn, ms: 0 }, who); tick(r, st(r).closeAt); st(r).since -= 1000 }
const reply = (r, who, right) => {
  const s = st(r), ok = CULTURE[s.q][1]
  act(r, 'answer', { turn: s.turn, i: s.choices.findIndex((x, i) => (x === ok) === right && !s.tried.includes(i)) }, who)
}
test('quiz: contenuti completi', () => {
  for (const [list, topics, least] of [[CULTURE, SUBJECTS, 100], [PUZZLES, KINDS, 30]]) {
    for (const t of Object.keys(topics)) assert.ok(list.filter((q) => q[4] === t).length >= least, t)
    assert.equal(new Set(list.map((q) => q[0])).size, list.length, 'nessuna domanda doppia')
    for (const q of list) {
      assert.equal(new Set([q[1], ...q[2]]).size, 4, q[0])
      assert.ok(!/[<>"]|undefined|NaN/.test(q.flat().join(' ')), q[0])
    }
  }
  assert.ok(PUZZLES.length >= 100)
})
test('quiz: punti, esclusione, tempo e fine', () => {
  const r = table(3); start(r, 'cultura', { topics: ['calcio', 'natura', 'falso'], rounds: 10 })
  assert.deepEqual(st(r).opts.topics, ['calcio', 'natura'])
  assert.equal(viewFor(r, 'p2').game.v.answer, null)
  buzz(r, 'p2'); assert.equal(st(r).by, 'p2')
  reply(r, 'p3', true); assert.equal(st(r).score.p3, 0, 'risponde solo chi si è prenotato')
  reply(r, 'p2', false); assert.equal(st(r).score.p2, -1); assert.equal(st(r).phase, 'ask')
  act(r, 'buzz', { turn: st(r).turn, ms: 0 }, 'p2'); assert.equal(st(r).buzzes.length, 0, 'chi ha sbagliato non riprova')
  act(r, 'buzz', { turn: st(r).turn - 1, ms: 0 }, 'p3'); assert.equal(st(r).buzzes.length, 0, 'un tocco vecchio non vale')
  buzz(r, 'p3'); assert.equal(tick(r, st(r).deadline), false); tick(r, st(r).deadline + 300)
  assert.equal(st(r).score.p3, -1); assert.ok(st(r).last.late)
  buzz(r, H); reply(r, H, true)
  assert.equal(st(r).score.p1, 1); assert.equal(st(r).phase, 'reveal'); assert.ok(viewFor(r, 'p2').game.v.answer)
  const seen = new Set()
  for (let i = 0; i < 9; i++) { act(r, 'next'); seen.add(CULTURE[st(r).q][4]); act(r, 'reveal') }
  assert.deepEqual([...seen].sort(), ['calcio', 'natura'])
  act(r, 'next'); assert.equal(st(r).phase, 'over')
  act(r, 'extend', { n: 10 }); assert.equal(st(r).phase, 'ask'); assert.equal(st(r).score.p1, 1); assert.equal(st(r).opts.rounds, 20)
})
test('quiz: vince chi è stato davvero più veloce, entro il ritardo ammesso', () => {
  const r = table(3); start(r, 'cultura')
  st(r).openAt -= 2000
  act(r, 'buzz', { turn: st(r).turn, ms: 1900 }, 'p2'); act(r, 'buzz', { turn: st(r).turn, ms: 1700 }, 'p3')
  tick(r, st(r).closeAt); assert.equal(st(r).by, 'p3')
  act(r, 'cancel'); st(r).openAt -= 2000
  act(r, 'buzz', { turn: st(r).turn, ms: -99999 }, 'p2')
  assert.ok(st(r).buzzes[0].ms >= 1390, 'un telefono non può inventarsi un tempo impossibile')
})
test('quiz a voce: gioca anche l’amministratore e la risposta la vede solo chi si è prenotato', () => {
  const r = table(3); start(r, 'genio', { mode: 'voce' })
  const sees = () => r.players.filter((p) => !p.manual && viewFor(r, p.id).game.v.answer).map((p) => p.id).join()
  assert.deepEqual(st(r).order, ['p1', 'p2', 'p3'])
  for (const p of r.players) assert.ok(screenOf(r, p.id).includes('LO SO!'), 'tutti hanno il pulsante, anche l’amministratore')
  act(r, 'peek'); assert.equal(sees(), '')
  buzz(r, 'p2'); assert.equal(sees(), '')
  act(r, 'judge', { ok: true }, 'p2'); assert.equal(st(r).phase, 'answer', 'prima si guarda, poi si segna')
  act(r, 'peek'); act(r, 'peek', {}, 'p3'); assert.equal(sees(), '', 'solo chi si è prenotato può guardare')
  act(r, 'peek', {}, 'p2'); assert.equal(sees(), 'p2')
  act(r, 'cancel'); assert.equal(st(r).phase, 'answer', 'dopo aver visto la risposta non si annulla')
  act(r, 'judge', { ok: true }, 'p3'); assert.equal(st(r).phase, 'answer', 'gli altri non segnano')
  act(r, 'judge', { ok: false }, 'p2'); assert.equal(st(r).score.p2, -1); assert.equal(sees(), '')
  act(r, 'undo'); assert.equal(st(r).score.p2, 0); assert.equal(st(r).by, 'p2')
  act(r, 'judge', { ok: false }, 'p2'); buzz(r, H); act(r, 'peek'); assert.equal(sees(), 'p1')
  act(r, 'judge', { ok: true }); assert.equal(st(r).score.p1, 1); assert.equal(sees(), 'p1,p2,p3')
  apply(r, H, { room: 1, t: 'addManual', name: 'Elio' }); start(r, 'genio', { mode: 'voce' })
  act(r, 'buzz', { turn: st(r).turn, as: 'p4' }); tick(r, st(r).closeAt); assert.equal(sees(), '')
  act(r, 'peek', { as: 'p4' }); assert.equal(sees(), 'p1', 'per chi è senza telefono si usa quello dell’amministratore')
  for (const id of ['p2', 'p3', 'p4']) apply(r, H, { room: 1, t: 'remove', id })
  assert.equal(st(r).phase, 'over')
})

/* ---------- Forza 4, Tris, Scopa e Briscola ---------- */
const move = (r, i) => { st(r).at = 0; act(r, 'move', { i, n: st(r).moves.length }, st(r).cur[st(r).turnOf]) }
test('categorie: ogni gioco sta in un gruppo', () => {
  for (const g of Object.values(GAMES)) assert.ok(GROUPS.some((x) => x[0] === g.phones), g.id)
})
test('forza 4: file, turni, doppio tocco, annulla, rotazione', () => {
  const r = table(3); start(r, 'forza4', { goal: 1 })
  act(r, 'move', { i: 0, n: 0 }, 'p2'); assert.equal(st(r).moves.length, 0, 'non è il suo turno')
  move(r, 0); act(r, 'move', { i: 0, n: 1 }, 'p2'); st(r).at = Date.now(); act(r, 'move', { i: 0, n: st(r).moves.length }, st(r).cur[st(r).turnOf])
  const n = st(r).moves.length
  while (st(r).moves.length > 1) act(r, 'undo')
  assert.ok(n >= 1)
  for (const i of [1, 0, 1, 0, 1, 0]) move(r, i)
  assert.equal(st(r).phase, 'end'); assert.equal(st(r).won, 0); assert.equal(st(r).score.p1, 1); assert.equal(st(r).line.length, 4)
  act(r, 'undo'); assert.equal(st(r).score.p1, 0); move(r, 0)
  act(r, 'next', {}, 'p3'); assert.equal(st(r).phase, 'end', 'chi guarda non decide')
  act(r, 'next'); assert.equal(st(r).phase, 'over')
  act(r, 'extend'); assert.deepEqual(st(r).cur, ['p1', 'p3']); assert.deepEqual(st(r).queue, ['p2']); assert.equal(st(r).turnOf, 1)
  for (let i = 0; i < 6; i++) move(r, 0)
  const full = st(r).moves.length; move(r, 0); assert.equal(st(r).moves.length, full, 'colonna piena')
  apply(r, H, { room: 1, t: 'remove', id: 'p3' }); assert.deepEqual(st(r).cur, ['p1', 'p2']); assert.equal(st(r).moves.length, 0)
  apply(r, H, { room: 1, t: 'remove', id: 'p2' }); assert.equal(st(r).phase, 'over')
  assert.ok(lineAt([0, 1, 1, null, 0, 1, null, null, 0], 8, 3, 3, 3))
})
test('tris: infinito tiene tre segni, classico può pareggiare', () => {
  const r = table(2); start(r, 'tris', { mode: 'infinito' })
  for (const i of [0, 1, 4, 2, 5, 3, 7]) move(r, i)
  assert.equal(st(r).board[0], null); assert.equal(st(r).board.filter((x) => x === 0).length, 3)
  start(r, 'tris', { mode: 'classico' })
  for (const i of [0, 1, 2, 4, 3, 5, 7, 6, 8]) move(r, i)
  assert.equal(st(r).phase, 'end'); assert.equal(st(r).won, null)
})
const D = (v) => v - 1, C = (v) => 9 + v, S = (v) => 19 + v, B = (v) => 29 + v
test('scopa: prese, primiera e punti', () => {
  assert.deepEqual(takes(D(7), [C(7), S(3), B(4)], false), [[C(7)]], 'la carta uguale ha la precedenza')
  assert.equal(takes(D(7), [C(3), S(4), B(5), C(2)], false).length, 2)
  assert.deepEqual(takes(D(1), [C(3), S(4)], true), [[C(3), S(4)]]); assert.deepEqual(takes(D(1), [C(1), S(4)], true), [[C(1)]])
  assert.deepEqual(takes(D(1), [C(3)], false), [])
  assert.equal(prime([D(7), C(7), S(7), B(7)]), 84); assert.equal(prime([D(7), C(7), S(7)]), 0)
  const c = countHand([[D(1), D(2), D(3), D(7), D(10), C(1), S(1), B(1)], [C(7), S(7)]], [1, 0], { napola: true, rebello: true })
  assert.deepEqual(c.total, [1 + 1 + 1 + 1 + 1 + 3 + 1, 0])
})
/** Gioca partite intere a caso controllando che nessuna carta si perda e che le mani altrui restino segrete. */
function playOut(id, n, opts) {
  const r = table(n + 1)
  if (n === 4) { start(r, id, opts); assert.equal(r.game, null, 'in cinque bisogna scegliere chi gioca') }
  apply(r, H, { room: 1, t: 'start', game: id, opts, players: r.players.slice(0, n).map((p) => p.id) })
  assert.equal(st(r).order.length, n)
  let guard = 0
  while (st(r).phase !== 'over' && guard++ < 5000) {
    const s = st(r)
    if (s.phase === 'count') { act(r, 'next'); continue }
    const who = s.order[s.at], c = s.hands[who][guard % s.hands[who].length]
    for (const p of r.players) {
      const v = viewFor(r, p.id).game.v
      assert.deepEqual(v.mine, s.order.includes(p.id) ? s.hands[p.id] : null)
      assert.ok(!('hands' in v) && typeof v.deck === 'number')
    }
    const wrong = s.order.find((x) => x !== who); act(r, 'play', { card: s.hands[wrong][0] }, wrong)
    const m = s.move
    if (id === 'scopa') {
      const all = [...s.deck, ...s.table, ...s.won.flat(), ...Object.values(s.hands).flat()]
      assert.equal(new Set(all).size, 40)
      const can = takes(c, s.table, s.opts.ace)
      if (can.length) { act(r, 'play', { card: c }, who); assert.equal(st(r).move, m, 'la presa è obbligatoria') }
      act(r, 'play', { card: c, take: can[guard % (can.length || 1)] }, who)
    } else {
      const all = [...s.deck, ...s.trick.map((t) => t.card), ...s.taken.flat(), ...Object.values(s.hands).flat()]
      assert.equal(new Set(all).size, s.order.length === 3 ? 39 : 40)
      act(r, 'play', { card: c }, who)
      if (st(r).phase === 'count') assert.equal(st(r).count.total.reduce((a, b) => a + b), 120)
    }
    assert.equal(st(r).move, m + 1)
    const ctx = { me: H, isHost: true, hostId: H, ui: { sel: st(r).hands[H]?.[0], moved: true }, name: String, who: String, players: r.players, at: 0 }
    const html = GAMES[id].render(viewFor(r, H).game.v, ctx); assert.ok(!/undefined|NaN|\[object/.test(html), html)
  }
  assert.equal(st(r).phase, 'over'); assert.ok(st(r).winner !== null)
  act(r, 'extend'); assert.equal(st(r).phase, 'play')
  apply(r, H, { room: 1, t: 'remove', id: 'p2' }); assert.equal(st(r).phase, 'over'); act(r, 'extend'); assert.equal(st(r).phase, 'over')
}
test('scopa: partite intere in 2, 3 e 4', () => {
  for (const [n, o] of [[2, {}], [3, { ace: true, napola: true }], [4, { pairs: true, rebello: true }], [4, { pairs: false }]]) for (let i = 0; i < 6; i++) playOut('scopa', n, o)
})
test('briscola: chi prende e partite intere', () => {
  assert.equal(best([C(3), C(1), D(2)], 2), 1); assert.equal(best([C(1), D(2), B(1)], 0), 1); assert.equal(best([C(2), D(1), B(1)], 2), 0); assert.equal(best([C(7), C(8), C(3)], 1), 2)
  for (const [n, o] of [[2, {}], [3, {}], [4, { pairs: true }], [4, { pairs: false }]]) for (let i = 0; i < 6; i++) playOut('briscola', n, o)
})
test('qr: si accetta solo un codice stanza', () => {
  assert.equal(codeFrom('https://andrea-kori.github.io/tavolata/#ABCDE'), 'ABCDE'); assert.equal(codeFrom(' abcde '), 'ABCDE')
  for (const x of ['https://example.com/', 'ABCDEF', '#AB1DE', '']) assert.equal(codeFrom(x), null)
})

/* ---------- Segreti: niente deve comparire prima del momento giusto, su nessun telefono ---------- */
const screenOf = (r, who, ui = {}) => {
  const v = viewFor(r, who)
  return GAMES[v.game.id].render(v.game.v, { me: who, isHost: who === H, hostId: H, ui, name: String, who: String, players: v.players, at: 0 })
}
test('segreti: nei quiz la risposta non arriva a nessun telefono prima del tempo', () => {
  for (const [id, list, opts] of [['genio', PUZZLES, { mode: 'voce' }], ['genio', PUZZLES, { mode: 'scelta' }], ['cultura', CULTURE, {}]]) {
    const r = table(4); start(r, id, { ...opts, rounds: 0 })
    for (let i = 0; i < 160; i++) {
      const s = st(r), [, ok, , why] = list[s.q]
      const closed = (when) => { for (const p of r.players) {
        const v = viewFor(r, p.id).game.v, html = screenOf(r, p.id).replace(/<b data-end[^/]*<\/b>/, '').replace(/<header>.*?<\/header>/s, '')
        assert.equal(v.answer, null, `${id} ${when}`)
        if (why) assert.ok(!JSON.stringify(v).includes(why) && !html.includes('secret-answer'), `${id} ${when}`)
        assert.ok(!html.includes('choice ok'))
        if (id === 'genio' && (opts.mode === 'voce' || when === 'prima')) { assert.equal(v.choices, null); assert.ok(!html.includes(`>${ok}<`) , `${id}: ${ok}`) }
      } }
      closed('prima'); buzz(r, 'p2'); closed('dopo la prenotazione'); act(r, 'cancel'); act(r, 'reveal')
      assert.equal(viewFor(r, 'p3').game.v.answer.text, ok)
      act(r, 'next')
    }
  }
})
test('segreti: quaquaraquà, roulette, impostore e chi sono', () => {
  let r = table(4); start(r, 'quaqua', { rounds: 0 })
  for (let i = 0; i < 200; i++) {
    for (const p of r.players) { const why = QUESTIONS[st(r).q][3]; assert.equal(viewFor(r, p.id).game.v.answer, null); assert.ok(!JSON.stringify(viewFor(r, p.id)).includes(why)); assert.ok(!screenOf(r, p.id).includes('face rear')) }
    act(r, 'show'); act(r, 'lose', { id: 'p2' })
  }
  start(r, 'roulette', { turns: 0 })
  for (let i = 0; i < 200; i++) {
    act(r, 'spin'); const s = st(r)
    if (s.lasting.some((l) => l.text === s.card[1])) { const html = screenOf(r, 'p2', { spinning: true }); assert.ok(!html.includes(fill(s.card[1], { p: s.p, q: s.q, mode: s.opts.mode }, (x) => `<b>${x}</b>`)), 'la regola si legge solo a ruota ferma') }
  }
  for (let i = 0; i < 60; i++) {
    start(r, 'impostore'); const s = st(r)
    for (const p of r.players) {
      const v = viewFor(r, p.id).game.v
      assert.equal(v.word, null); assert.equal(v.impostors, null)
      if (s.impostors.includes(p.id)) assert.ok(!JSON.stringify(v).includes(`"${s.word}"`))
      const html = screenOf(r, p.id); assert.ok(!html.includes(s.word) && !html.includes('L’impostore</h2>'), 'la carta parte coperta')
    }
    start(r, 'chisono'); const w = st(r).who
    for (const p of r.players) {
      assert.ok(!JSON.stringify(viewFor(r, p.id).game).includes(`"${w[p.id]}"`), 'nessuno riceve il proprio personaggio')
      const html = screenOf(r, p.id, { hide: true }); for (const x of Object.values(w)) assert.ok(!html.includes(`>${x}<`))
    }
  }
  const n = st(r).round; act(r, 'again'); assert.equal(st(r).round, n + 1)
})
test('segreti: dadi e carte degli altri mai inviati, i propri coperti quando serve', () => {
  const r = table(4)
  for (let i = 0; i < 40; i++) {
    start(r, 'perudo'); act(r, 'rollAll')
    for (const p of r.players) { const v = viewFor(r, p.id).game.v; assert.equal(v.all, null); assert.equal(v.tally, null); assert.ok(!('dice' in v)); assert.ok(!/class="die/.test(screenOf(r, p.id, { hide: true })), 'dadi coperti') }
    for (const id of ['scopa', 'briscola']) {
      start(r, id)
      for (const p of r.players) {
        const v = viewFor(r, p.id).game.v, s = st(r)
        assert.deepEqual(v.mine, s.hands[p.id]); assert.equal(typeof v.deck, 'number')
        for (const k of ['hands', 'won', 'taken']) assert.ok(!(k in v), k)
        const shown = (screenOf(r, p.id, { hide: true }).match(/class="carta/g) ?? []).length
        assert.equal(shown, id === 'scopa' ? 4 : 1, 'si vedono solo le carte sul tavolo')
      }
    }
  }
})

/* ---------- Scopa catanese ---------- */
test('scopa catanese: sei punti, con i cocci al posto dei denari', () => {
  const D = (v) => v - 1, X = (v) => 9 + v
  const all = Array.from({ length: 10 }, (_, i) => D(i + 1))
  assert.equal(cocci(all), 31); assert.equal(cocci([D(7)]), 7); assert.equal(cocci([D(6), D(1), D(8), X(7)]), 8)
  const o = { points: 'catania', rebello: true }
  // Quattro carte d'oro contro sei, ma più cocci: vince chi ha più cocci.
  const c = countHand([[D(7), D(6), D(5), D(8)], [D(1), D(2), D(3), D(4), D(9), D(10)]], [1, 0], o)
  assert.deepEqual(Object.fromEntries(c.rows.map((r) => [r[0], r[2]])), { Carte: [0, 1], 'Cocci d’oro': [1, 0], 'Sette d’oro': [1, 0], 'Donna d’oro': [1, 0], 'Cavallo d’oro': [0, 1], 'Re d’oro': [0, 1], Scope: [1, 0] })
  assert.deepEqual(c.total, [4, 3])
  const r = table(2); start(r, 'scopa', { points: 'catania' }); assert.equal(st(r).opts.points, 'catania')
  for (const points of ['classica', 'catania']) { const t = GAMES.scopa.rules({ goal: 11, points }); for (const w of ['Asso piglia tutto', 'Napola', 'Re bello']) assert.ok(t.includes(`<h4>${w}`), `${w} spiegato anche se spento`) }
})

/* ---------- Parole vietate ---------- */
test('parole vietate: carte ben fatte', () => {
  assert.ok(WORDS.length >= 400); assert.equal(new Set(WORDS.map((w) => w[0].toLowerCase())).size, WORDS.length)
  for (const w of WORDS) { assert.equal(w.length, 6, w[0]); assert.equal(new Set(w.map((x) => x.toLowerCase())).size, 6, w.join()); assert.ok(w.every((x) => x === x.trim() && x)) }
})
test('parole vietate: punti, scarti gratis, errori e correzioni', () => {
  const o = { free: 3, penalty: 'meno' }, P = (...r) => r.map((x) => ({ r: x }))
  assert.deepEqual(count(P(0, 0, 'skip', 'skip', 'skip', 'none'), 0, o).pts, [2, 0])
  assert.deepEqual(count(P(0, 'skip', 'skip', 'skip', 'skip', 'skip', 'err'), 0, o).pts, [-2, 0])
  assert.deepEqual(count(P(1, 'skip', 'err'), 1, { free: 0, penalty: 'altri' }).pts, [2, 1])
  assert.deepEqual(count(P(0, 1, 1), 0, o).pts, [1, 2], 'dentro tutti')
})
test('parole vietate: turno completo, segreti, tempo doppio e squadre', () => {
  const r = table(6), s = () => st(r), at = (n) => { s().since -= 1000; return { n: s().n } }
  assert.equal(startProblem(GAMES.parole, 3), 'Servono almeno 4 giocatori')
  start(r, 'parole', { time: 60 })
  assert.deepEqual(s().teams.map((t) => t.length), [3, 3])
  act(r, 'move', { id: s().teams[0][0] }); act(r, 'move', { id: s().teams[0][0] }); act(r, 'go'); assert.equal(s().phase, 'teams', 'una squadra da uno non parte')
  act(r, 'mix'); act(r, 'go'); assert.equal(s().phase, 'roll')
  const seen = new Set()
  for (let i = 0; i < 80; i++) { s().phase = 'roll'; act(r, 'roll'); seen.add(s().face) }
  assert.equal(seen.size, 5, 'escono tutte le facce')
  const go = (face, dev) => { s().phase = 'ready'; s().face = face; s().only = null; s().by = s().teams[s().team].find((x) => x === dev) ?? s().by; if (face === 'uno') { act(r, 'start', {}, dev); assert.equal(s().phase, 'ready', 'prima si sceglie il compagno'); act(r, 'only', { id: s().teams[s().team].find((x) => x !== s().by) }) } act(r, 'start', {}, dev) }
  for (const face of ['classico', 'uno', 'statua', 'dentro', 'doppio']) {
    const team = s().team, dev = s().teams[team][1]
    go(face, dev); assert.equal(s().phase, 'play'); assert.equal(s().holder, dev)
    for (const p of r.players) {
      const v = viewFor(r, p.id).game.v, foe = s().teams[1 - team].includes(p.id), ok = p.id === dev || (foe && face !== 'dentro')
      assert.equal(!!v.word, ok, `${face} ${p.id}`)
      if (!ok) assert.ok(!screenOf(r, p.id).includes(`<h2>${WORDS[s().q][0]}</h2>`))
    }
    const before = [...s().score], n = s().n
    act(r, 'mark', { r: team, n }, dev); assert.equal(s().n, n + 1)
    act(r, 'mark', { r: team, n: n + 1 }, dev); assert.equal(s().n, n + 1, 'il doppio tocco non vale')
    act(r, 'mark', { r: 'err', ...at() }, dev); act(r, 'mark', { r: 'skip', ...at() }, dev)
    act(r, 'mark', { r: 'err', ...at() }, H === dev ? 'p2' : H); assert.equal(s().played.length, 3, 'segna solo chi ha il telefono')
    act(r, 'mark', { r: 1 - team, ...at() }, dev); assert.equal(s().played.length, face === 'dentro' ? 4 : 3)
    const w = s().played.at(-1).q; act(r, 'back', { n: s().n }, dev); assert.equal(s().q, w); assert.ok(s().held !== null)
    act(r, 'pause', {}, dev); assert.equal(viewFor(r, dev).game.v.word, null, 'in pausa la carta è coperta'); assert.equal(tick(r, Date.now() + 1e7), false); act(r, 'pause', {}, dev)
    const long = s().deadline - Date.now(); assert.ok(face === 'doppio' ? long > 110000 : long < 61000)
    assert.equal(tick(r, s().deadline - 1), false); assert.equal(tick(r, s().deadline), true); assert.equal(s().phase, 'recap')
    screenOf(r, dev); act(r, 'fix', { i: 1, r: team }, dev); assert.equal(s().played[1].r, team)
    act(r, 'next', {}, dev); assert.equal(s().team, 1 - team); assert.equal(s().score[team], before[team] + 2)
  }
  assert.equal(s().phase, 'ready', 'dopo il tempo doppio gli avversari non lanciano'); assert.equal(s().face, 'doppio')
  act(r, 'start'); s().deadline = Date.now(); tick(r, Date.now()); act(r, 'next'); assert.equal(s().phase, 'roll', 'il tempo doppio non si passa all’infinito')
  const pts = [...s().score]; act(r, 'end'); assert.equal(s().phase, 'over'); screenOf(r, H); act(r, 'more'); assert.equal(s().phase, 'roll'); assert.deepEqual(s().score, pts)
  const t = s().teams[0].filter((x) => x !== H); for (const id of t.slice(0, 2)) apply(r, H, { room: 1, t: 'remove', id })
  if (s().teams[0].length < 2) { assert.equal(s().phase, 'teams'); act(r, 'move', { id: s().teams[1][0] }); act(r, 'go'); assert.equal(s().phase, 'roll'); assert.deepEqual(s().score, pts) }
  apply(r, H, { room: 1, t: 'remove', id: s().order.find((x) => x !== H) }); assert.equal(s().phase, 'over')
})
test('parole vietate: tutti spiegano lo stesso numero di volte', () => {
  const r = table(6); start(r, 'parole', { die: false }); act(r, 'go')
  for (let i = 0; i < 12; i++) { assert.equal(st(r).phase, 'ready'); act(r, 'start'); st(r).deadline = 0; tick(r, 1); act(r, 'next') }
  assert.deepEqual(Object.values(st(r).done), [2, 2, 2, 2, 2, 2]); assert.deepEqual(st(r).turns, [6, 6])
})

/* ---------- Mimo ---------- */
test('mimo: carte ben fatte, tipi scelti e carta mai mostrata ai compagni', () => {
  assert.equal(new Set(MIMES.map((x) => x[0].toLowerCase())).size, MIMES.length, 'nessun doppione')
  for (const k of Object.keys(MIME_KINDS)) assert.ok(MIMES.filter((x) => x[1] === k).length >= 75, k)
  const r = table(6), s = () => st(r); start(r, 'mimo', { kinds: ['film', 'animali'] }); act(r, 'go')
  const seen = new Set(); for (let i = 0; i < 80; i++) { s().phase = 'roll'; act(r, 'roll'); seen.add(s().face) }
  assert.deepEqual([...seen].sort(), ['classico', 'dentro', 'doppio', 'mano', 'uno'], 'da fermi non si mima')
  s().phase = 'ready'; s().face = 'mano'; act(r, 'start')
  for (let i = 0; i < 100; i++) {
    assert.ok(['film', 'animali'].includes(MIMES[s().q][1])); s().since = 0; act(r, 'mark', { r: s().team, n: s().n })
    assert.ok(!screenOf(r, H).includes('undefined'))
    for (const p of r.players) { const v = viewFor(r, p.id).game.v, foe = s().teams[1 - s().team].includes(p.id); assert.equal(!!v.word, p.id === H || foe); if (v.word) assert.deepEqual(v.word.lines, []) }
  }
  assert.equal(viewFor(r, H).game.v.score[s().team], 100)
})

/* ---------- Chi sono? con i personaggi scritti dai giocatori ---------- */
test('chi sono: i nostri personaggi vanno a caso a un altro e restano segreti', () => {
  const NAMES = ['Totò', 'Batman', 'Zio Pino', 'Cleopatra'], got = {}
  for (let i = 0; i < 300; i++) {
    const r = table(4); start(r, 'chisono', { names: 'nostri' })
    r.players.forEach((p, k) => {
      assert.equal(st(r).phase, 'write'); act(r, 'write', { text: NAMES[k] }, p.id)
      if (k < 3) for (const q of r.players) { const all = JSON.stringify(viewFor(r, q.id).game) + screenOf(r, q.id); NAMES.forEach((x, j) => { if (j !== r.players.indexOf(q)) assert.ok(!all.includes(x), 'nessuno vede cosa scrivono gli altri') }) }
    })
    assert.equal(st(r).phase, 'play'); const who = st(r).who
    assert.deepEqual(Object.values(who).sort(), [...NAMES].sort())
    r.players.forEach((p, k) => { assert.notEqual(who[p.id], NAMES[k], 'mai il proprio'); assert.equal(viewFor(r, p.id).game.v.who[p.id], null); got[`${k}>${who[p.id]}`] = 1 })
  }
  assert.equal(Object.keys(got).length, 12, 'ogni personaggio può finire a chiunque altro')
  const r = table(3); start(r, 'chisono', { names: 'nostri' })
  act(r, 'write', { text: 'Totò' }, 'p2'); act(r, 'write', { text: ' toto ' }, 'p3'); assert.equal(viewFor(r, 'p3').game.v.clash, true); assert.equal(viewFor(r, 'p2').game.v.clash, false)
  act(r, 'rewrite', {}, 'p2'); act(r, 'write', { text: 'Rocky' }, 'p2'); act(r, 'write', { text: '   ' }, 'p3'); assert.deepEqual(viewFor(r, H).game.v.wrote, ['p2'])
  act(r, 'write', { text: 'Zorro' }); apply(r, H, { room: 1, t: 'remove', id: 'p3' }); assert.equal(st(r).phase, 'play', 'se esce chi manca si parte'); assert.deepEqual(st(r).who, { p1: 'Rocky', p2: 'Zorro' })
  act(r, 'again'); assert.equal(st(r).phase, 'write'); act(r, 'write', { text: 'Pippo' }, 'p2'); act(r, 'fill', {}, 'p2'); assert.equal(st(r).phase, 'write'); act(r, 'fill'); assert.equal(st(r).who.p1, 'Pippo')
})

test('rinominare: solo l’amministratore, senza toccare punti e posto, anche dopo una riconnessione', () => {
  const r = table(3); start(r, 'quaqua'); act(r, 'show'); act(r, 'lose', { id: 'p2' })
  const order = [...st(r).order], old = r.players[1].asked, token = r.players[1].token
  assert.equal(apply(r, 'p3', { room: 1, t: 'rename', id: 'p2', name: 'Ciccio' }), false)
  apply(r, H, { room: 1, t: 'rename', id: 'p2', name: '  Ciccio  ' }); assert.equal(viewFor(r, 'p3').players[1].name, 'Ciccio')
  assert.equal(st(r).score.p2, 1); assert.deepEqual(st(r).order, order)
  apply(r, H, { room: 1, t: 'rename', id: 'p2', name: '   ' }); assert.equal(r.players[1].name, 'Ciccio')
  apply(r, H, { room: 1, t: 'rename', id: 'p3', name: 'ciccio' }); assert.equal(r.players[2].name, 'ciccio 2', 'mai due nomi uguali')
  apply(r, H, { room: 1, t: 'rename', id: H, name: 'Capo' }); assert.equal(r.players[0].name, 'Capo')
  join(r, { name: old, token }); assert.equal(r.players[1].name, 'Ciccio', 'il nome resta dopo la riconnessione')
  join(r, { name: 'Nuovo', token }); assert.equal(r.players[1].name, 'Nuovo', 'chi rientra con un altro nome lo cambia')
})

/* ---------- Correzioni dopo la revisione ---------- */
const leave = (r, id) => apply(r, H, { room: 1, t: 'remove', id })
const paint = (r, who, ui = {}) => { const v = viewFor(r, who); return GAMES[v.game.id].render(v.game.v, { me: who, isHost: who === H, hostId: H, ui, name: (id) => id, who: (id) => `[${id}]`, players: v.players, at: 0 }) }

test('una mossa in ritardo non vale per la partita dopo', () => {
  const r = table(3); start(r, 'cultura'); const d = r.game.deal
  start(r, 'cultura'); assert.equal(st(r).turn, 1)
  assert.equal(applyRemote(r, 'p2', { t: 'buzz', turn: 1, d }), false); assert.equal(st(r).buzzes.length, 0)
  assert.equal(applyRemote(r, 'p2', { t: 'buzz', turn: 1, d: r.game.deal }), true); assert.equal(st(r).buzzes.length, 1)
  for (const bad of [null, 5, 'x', { room: 1, t: 'end' }]) assert.equal(applyRemote(r, 'p2', bad), false)
})
test('scopa e briscola: se qualcuno esce a partita finita il risultato resta ma non si continua', () => {
  for (const id of ['scopa', 'briscola']) {
    const r = table(3); start(r, id); Object.assign(st(r), { phase: 'over', winner: 0 }); st(r).score[0] = 11
    leave(r, 'p3'); act(r, 'extend'); assert.equal(st(r).phase, 'over'); assert.equal(st(r).broken, undefined); assert.ok(!paint(r, H).includes('extend'))
    const q = table(3); start(q, id); leave(q, 'p3'); assert.equal(st(q).broken, true)
  }
})
test('squadre: uno solo con chi esce, annullamenti in fila, tempo dopo una ricarica e carta coperta', () => {
  const r = table(6); start(r, 'parole'); act(r, 'go'); const s = st(r)
  Object.assign(s, { phase: 'ready', face: 'uno', only: null })
  const mates = s.teams[s.team].filter((id) => id !== s.by && id !== H)
  if (mates.length === 2) { leave(r, mates[0]); assert.equal(s.only, mates[1]) } else { leave(r, mates[0]); assert.equal(s.only, s.teams[s.team].find((id) => id !== s.by)) }
  act(r, 'start'); assert.equal(s.phase, 'play')
  const cards = [s.q]
  for (let i = 0; i < 2; i++) { s.since = 0; act(r, 'mark', { r: s.team, n: s.n }); cards.push(s.q) }
  for (let i = 0; i < 2; i++) act(r, 'back', { n: s.n })
  assert.equal(s.q, cards[0]); assert.equal(s.played.length, 0)
  for (let i = 1; i < 3; i++) { s.since = 0; act(r, 'mark', { r: s.team, n: s.n }); assert.equal(s.q, cards[i], 'nessuna carta va persa') }
  const word = viewFor(r, H).game.v.word.title
  assert.ok(paint(r, H).includes(word)); assert.ok(!paint(r, H, { hide: true }).includes(word)); assert.ok(!paint(r, H, { hide: true }).includes('"mark'))
  const now = Date.now()
  s.deadline = now + 2000; GAMES.parole.resume(s, now); assert.equal(s.rest, 2000, 'ricaricare non regala tempo')
  s.paused = false; s.deadline = now - 1; GAMES.parole.resume(s, now); assert.equal(s.paused, false); GAMES.parole.tick(s, now); assert.equal(s.phase, 'recap')
})
test('quiz: emergenza dell’amministratore, soluzione già vista, scadenze precise', () => {
  const r = table(3); start(r, 'genio', { mode: 'voce' }); const g = GAMES.genio, s = st(r)
  const book = (id) => { act(r, 'buzz', { turn: s.turn, ms: 5 }, id); g.tick(s, s.closeAt) }
  book('p2'); act(r, 'peek', {}, 'p2')
  assert.ok(!paint(r, 'p2', { hide: true }).includes('secret-answer')); assert.ok(paint(r, 'p2').includes('secret-answer'))
  const sent = [...paint(r, H).matchAll(/data-act="([^"]+)"/g)].map((m) => JSON.parse(m[1].replaceAll('&quot;', '"'))).find((a) => a.t === 'judge' && a.ok)
  assert.equal(apply(r, H, sent), true); assert.equal(s.score.p2, 1); assert.equal(s.phase, 'reveal')
  act(r, 'undo'); act(r, 'judge', { ok: false }); assert.equal(s.score.p2, -1); assert.equal(s.phase, 'reveal', 'chi ha già visto la soluzione non può rispondere')
  act(r, 'next'); assert.equal(s.seen, false)
  book('p3'); act(r, 'peek', {}, 'p3'); act(r, 'judge', { ok: false }, 'p3'); assert.equal(s.phase, 'ask', 'di solito gli altri possono ancora provare')
  s.closeAt = Date.now() - 1; act(r, 'buzz', { turn: s.turn, ms: 0 }, 'p2'); assert.equal(s.buzzes.length, 0)
  const q = table(2); start(q, 'cultura'); const c = st(q); Object.assign(c, { phase: 'answer', by: 'p2', since: 0, deadline: Date.now() - 400 })
  act(q, 'answer', { i: 0, turn: c.turn }, 'p2'); assert.equal(c.phase, 'answer')
})
test('chi sono: chi guarda non vede i personaggi, e valgono anche altri alfabeti', () => {
  const r = table(3); start(r, 'chisono'); join(r, { name: 'Tardi', token: tk(8) }); const names = Object.values(st(r).who)
  const all = JSON.stringify(viewFor(r, 'p4').game) + paint(r, 'p4'); for (const x of names) assert.ok(!all.includes(x))
  act(r, 'solve', { id: 'p2' }); assert.equal(viewFor(r, 'p4').game.v.who.p2, st(r).who.p2)
  const q = table(2); start(q, 'chisono', { names: 'nostri' }); act(q, 'write', { text: 'Мария' }); act(q, 'write', { text: '悟空' }, 'p2'); assert.equal(st(q).phase, 'play')
  const w = table(2); start(w, 'chisono', { names: 'nostri' }); assert.ok(!paint(w, H, { draft: 'Batman' }).includes('Batman')); assert.ok(paint(w, H, { draft: 'Batman', writing: true }).includes('Batman'))
})
test('perudo: il palifico non passa a un altro e non vale in due', () => {
  const r = table(3); start(r, 'perudo'); const s = st(r); Object.assign(s, { phase: 'reveal', palifico: true, starter: 'p2' })
  leave(r, 'p3'); act(r, 'none'); assert.equal(s.palifico, false)
  const q = table(5); start(q, 'perudo'); Object.assign(st(q), { phase: 'reveal', palifico: true, starter: 'p2' }); leave(q, 'p2'); act(q, 'none'); assert.equal(st(q).palifico, false)
  const w = table(5); start(w, 'perudo'); Object.assign(st(w), { phase: 'reveal', palifico: true, starter: 'p2' }); act(w, 'none'); assert.equal(st(w).palifico, true)
})
test('sfide a due: vittoria decisiva e annulla dopo una mossa non valida', () => {
  const r = table(3); start(r, 'tris', { goal: 1 }); const s = st(r)
  Object.assign(s, { phase: 'end', won: 0 }); s.score[s.cur[0]] = 1; leave(r, 'p2'); assert.equal(s.phase, 'over')
  const q = table(2); start(q, 'tris'); act(q, 'move', { i: 4, n: 0 }); st(q).at = 0; act(q, 'move', { i: 4, n: 1 }, 'p2'); assert.ok(st(q).undo); act(q, 'undo'); assert.equal(st(q).moves.length, 0)
})
test('roulette: mai lo stesso nome due volte di fila, neanche se qualcuno esce', () => {
  for (let i = 0; i < 200; i++) {
    const r = table(4); start(r, 'roulette', { turns: 0 }); for (let k = 0; k < 4; k++) act(r, 'spin')
    const last = st(r).p; const out = r.players.find((p) => p.id !== last && p.id !== H).id
    st(r).q = out; leave(r, out); act(r, 'spin'); assert.notEqual(st(r).p, last)
  }
})
test('domande: mai due risposte che si contengono a vicenda nelle tabelle dei Mondiali', () => {
  for (const [q, ok, wrong] of CULTURE) if (q.includes('Mondiali di calcio del')) for (const w of wrong) assert.ok(!w.includes(ok) && !ok.includes(w), q)
})
