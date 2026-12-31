import { act, drawFrom, esc, pick, shuffle } from '../util.js'
import { CARDS, PENALTY, TYPES, WATER, crowdOnly, drinksOnly } from '../data/roulette.js'
import { extender, podium } from '../parts.js'
import { ICON } from '../art.js'

// Mai più di sei regole attive insieme. Su ogni quattro carte, tre fanno bere qualcuno di sicuro.
function pool(s, sure) {
  const ids = CARDS.map((_, i) => i).filter((i) => CARDS[i][0] !== 'regola' || (s.opts.lasting && s.lasting.length < 6))
  const ok = ids.filter((i) => CARDS[i][2] === sure && (s.opts.mode === 'alcol' || !drinksOnly(CARDS[i])) && (s.order.length > 2 || !crowdOnly(CARDS[i])))
  // Mai più di due carte di fila dello stesso tipo, se c'è alternativa.
  const [a, b] = s.types ?? []
  const varied = a && a === b ? ok.filter((i) => CARDS[i][0] !== a) : ok
  return varied.length ? varied : ok
}
function nextCard(s, used, swap = false) {
  const before = s.card
  s.called ??= {}
  // Una carta scartata non conta tra le volte in cui si è stati chiamati.
  if (swap && s.q && before[1].includes('{q}')) s.called[s.q]--
  // La pausa arriva ogni dieci giri, solo quando si beve.
  if (s.opts.mode === 'alcol' && s.turn % 10 === 0 && s.waterAt !== s.turn) {
    s.waterAt = s.turn
    s.card = WATER
  } else {
    if (!swap || before[0] === 'pausa') {
      if (!s.plan.length) s.plan = shuffle([1, 1, 1, 0])
      s.sure = s.plan.pop()
    }
    s.card = CARDS[drawFrom(pool(s, s.sure), used)]
  }
  // Il tipo della carta scartata con «Passo» non conta.
  s.types = [s.card[0], ...(s.types ?? []).slice(swap ? 1 : 0)].slice(0, 2)
  // Anche il secondo nome è equilibrato: tocca a chi è stato chiamato meno volte.
  s.q = null
  if (!s.card[1].includes('{q}')) return
  const others = s.order.filter((id) => id !== s.p)
  const least = Math.min(...others.map((id) => s.called[id] ?? 0))
  s.q = pick(others.filter((id) => (s.called[id] ?? 0) === least))
  s.called[s.q] = least + 1
}
export function fill(text, s, name) {
  const words = PENALTY[s.mode]
  return text.replace(/\{(\w+)\}/g, (_, k) => (k === 'p' ? name(s.p) : k === 'q' ? name(s.q) : words[k] ?? ''))
    .replace(/(^|[.!?:]\s+)(\p{Ll})/gu, (m, a, b) => (a.includes(':') ? m : a + b.toUpperCase()))
}
export default {
  id: 'roulette', phones: 'uno', name: 'La roulette', tag: 'Gira il nome, esegui la penitenza', color: 'orange',
  min: 2, max: 20, onePhone: true,
  options: [
    { key: 'mode', label: 'Versione', def: 'alcol', choices: [['alcol', 'Con alcol'], ['soft', 'Senza alcol']] },
    { key: 'lasting', label: 'Regole che durano', def: true, choices: [[true, 'Sì'], [false, 'No']] },
    { key: 'turns', label: 'Giri', def: 30, choices: [[15, '15'], [30, '30'], [50, '50'], [0, 'Infiniti']] },
  ],
  rules: (o) => `<p>Basta <b>un telefono solo</b>: aggiungi i nomi di chi gioca, poi gira la ruota.</p>
    <h4>Come si gioca</h4><ul><li>La ruota sceglie un nome e la carta dice cosa fare. Nessuno viene saltato: in ogni tornata tutti i nomi escono una volta, in ordine casuale, e nessuno esce due volte di fila. Anche il secondo nome delle carte è distribuito in modo equo.</li>
    <li><b>Tocca a te</b>: la carta dice chi ${o.mode === 'alcol' ? 'beve' : 'prende un pegno'}. <b>Penitenza</b>: la esegue chi è uscito. <b>Sfida</b>: partecipa tutto il gruppo.</li>
    ${o.mode === 'alcol' ? '<li>Almeno tre carte su quattro fanno bere qualcuno di sicuro.</li>' : ''}<li><b>Destra e sinistra</b> si guardano dal punto di vista di chi è uscito.</li></ul>
    <h4>Regole che durano ${o.lasting ? '(attive)' : '(spente)'}</h4><ul><li>Alcune carte valgono per qualche giro o per tutta la partita. L'app le tiene in elenco e le toglie quando scadono.</li>
    <li>Quelle con «a ogni giro» si ripetono ogni volta che si gira la ruota. Non ce ne sono mai più di sei attive insieme.</li><li>Baci e abbracci solo con chi è d’accordo.</li><li>Se due regole si contraddicono vale l'ultima uscita. Se una regola non piace, l'amministratore la toglie.</li></ul>
    <h4>${o.mode === 'alcol' ? 'Con alcol' : 'Senza alcol'}</h4>${o.mode === 'alcol'
    ? '<ul><li>Solo per maggiorenni. Un sorso è un sorso, e chiunque può sostituire l’alcol con acqua o una bibita, senza spiegazioni.</li><li>Ogni dieci giri c’è un giro d’acqua. Chi guida gioca senza alcol.</li></ul>'
    : '<ul><li>Al posto delle bevute si prendono <b>pegni</b>. L’amministratore li segna toccando il nome.</li><li>Al terzo pegno il gruppo sceglie una penitenza e il conto riparte da zero.</li></ul>'}
    <h4>Fine della partita</h4><ul><li>${o.turns ? `Dopo ${o.turns} giri` : 'Quando decidete voi'}. In qualsiasi momento, anche alla fine, si possono aggiungere giri: regole attive e pegni restano.</li></ul>
    <h4>Casi particolari</h4><ul><li><b>Voto in parità</b>: paga chiunque sia a pari merito.</li><li><b>Sorsi piccoli</b> nelle prove in equilibrio, a occhi chiusi o quando qualcuno ti imbocca: chi beve decide sempre quando fermarsi.</li><li>Chi non se la sente dice <b>passo</b>: si cambia carta, senza penalità.</li><li>In due, «chi ti sta a destra» è sempre l'altro.</li></ul>`,
  hostOnly: ['spin', 'swap', 'drop', 'pegno', 'stop', 'extend'],
  init(ids, opts) {
    return { order: ids, opts, turn: 0, bag: [], plan: [], sure: 1, p: null, q: null, card: null, waterAt: 0, lasting: [], pegni: {}, seq: 0, paid: null, over: false }
  },
  actions: {
    spin(s, a, { used }) {
      if (s.over || s.order.length < 2) return
      if (s.opts.turns && s.turn >= s.opts.turns) { s.over = true; return }
      if (s.card?.[3]) {
        s.lasting.push({ n: ++s.seq, text: s.card[1], p: s.p, q: s.q, left: s.card[3] === 'sempre' ? null : s.card[3] + 1 })
        s.card = null
      }
      s.turn++
      s.lasting = s.lasting.filter((l) => l.left === null || --l.left > 0)
      s.bag = s.bag.filter((id) => s.order.includes(id))
      if (!s.bag.length) s.bag = [...s.order]
      const next = pick(s.bag.length > 1 ? s.bag.filter((id) => id !== s.prev) : s.bag)
      s.bag = s.bag.filter((id) => id !== next)
      s.p = s.prev = next
      s.paid = null
      nextCard(s, used)
    },
    swap(s, a, { used }) { if (s.card && !s.over) nextCard(s, used, true) },
    drop(s, a) { s.lasting = s.lasting.filter((l) => l.n !== a.n) },
    pegno(s, a) {
      if (!s.order.includes(a.id)) return
      const n = (s.pegni[a.id] ?? 0) + 1
      s.pegni[a.id] = n % 3
      s.paid = n === 3 ? a.id : null
    },
    stop(s) { s.over = true },
    extend(s, a) {
      if (s.order.length < 2) return
      s.opts.turns = a.n === 0 ? 0 : Math.max(s.opts.turns, s.turn) + 10
      s.over = false
    },
  },
  leave(s, pid) {
    if (!s.order.includes(pid)) return
    s.order = s.order.filter((id) => id !== pid)
    s.lasting = s.lasting.filter((l) => l.p !== pid && l.q !== pid)
    if (s.order.length < 2) s.over = true
    else if (s.p === pid || s.q === pid) { s.card = null; s.p = null; s.q = null }
  },
  view(s) {
    return { order: s.order, opts: s.opts, turn: s.turn, p: s.p, q: s.q, card: s.card, lasting: s.lasting, pegni: s.pegni, paid: s.paid, over: s.over }
  },
  animate: (a, b) => (b.turn > a.turn && b.card && !b.over ? { ms: 3300, key: 'spinning' } : null),
  render(v, c) {
    const n = c.who
    const say = (x) => fill(x.text, { p: x.p, q: x.q, mode: v.opts.mode }, (id) => `<b>${esc(c.name(id))}</b>`)
    const again = c.isHost ? act('Ricomincia da zero', { room: 1, t: 'start', game: 'roulette', opts: v.opts }) : ''
    if (v.over) return `${podium(`Siete sopravvissuti a ${v.turn} giri`, [], c)}${v.order.length < 2 ? '<p class="note">Per continuare servono almeno 2 giocatori.</p>' : c.isHost ? `<section class="panel"><h3>Continua a giocare</h3><p class="fine">Le regole attive restano valide.</p>${extender('giri')}</section>${again}` : ''}`
    // Mentre la ruota gira la regola appena uscita non si deve ancora leggere.
    const rules = v.lasting.filter((l) => !(c.ui.spinning && v.card && l.text === v.card[1]))
    const lasting = rules.length ? `<section class="panel lasting"><h3>Regole attive</h3><ul>${rules.map((l) => `<li><span>${say(l)}</span><em>${l.left === null ? 'sempre' : l.left === 1 ? 'ultimo giro' : `${l.left} giri`}</em>${c.isHost ? act('Togli', { t: 'drop', n: l.n }, 'tiny') : ''}</li>`).join('')}</ul></section>` : ''
    const pegni = v.opts.mode === 'soft' && c.isHost ? `<section class="panel"><h3>Segna un pegno</h3><div class="grid">${v.order.map((id) => act(`${n(id)}<small>${v.pegni[id] ?? 0} su 3</small>`, { t: 'pegno', id }, 'player')).join('')}</div></section>` : ''
    if (c.ui.spinning || !v.card) {
      return `${wheel(v, c)}${c.ui.spinning ? '<p class="status">Gira, gira…</p>' : c.isHost ? act('Gira la ruota', { t: 'spin' }, 'main big') : '<p class="wait">Tra poco si gira</p>'}${lasting}`
    }
    const last = v.opts.turns && v.turn >= v.opts.turns
    const paid = v.paid ? `<p class="banner">Terzo pegno per ${n(v.paid)}: il gruppo sceglie la penitenza</p>` : ''
    return `${paid}<section class="dare ${v.card[0]}"><header><i>${ICON[v.card[0]]}</i><b>${TYPES[v.card[0]]}</b><span>Giro ${v.turn}${v.opts.turns ? ` di ${v.opts.turns}` : ''}</span></header>
      <h2>${say({ text: v.card[1], p: v.p, q: v.q })}</h2><div class="mark">${ICON[v.card[0]]}</div><footer>${v.card[3] ? (v.card[3] === 'sempre' ? 'Vale per tutta la partita' : `Vale per ${v.card[3]} giri`) : ''}</footer></section>
      ${c.isHost ? `${act(last ? 'Fine dei giri' : 'Gira ancora', { t: 'spin' }, 'main big')}<div class="pair">${act('Passo, cambia carta', { t: 'swap' }, 'tiny')}</div>` : ''}${lasting}${pegni}${c.isHost ? `<details class="panel"><summary>Aggiungi giri${v.opts.turns ? '' : ' (ora sono infiniti)'}</summary>${extender('giri')}</details>` : ''}`
  },
}
const COLORS = ['#d6402b', '#f0b429', '#2f62ad', '#fbf3df', '#e87b2e', '#6b4a9e']
function wheel(v, c) {
  const k = v.order.length
  const step = 360 / k
  const pt = (deg, r) => [100 + r * Math.sin(deg * Math.PI / 180), 100 - r * Math.cos(deg * Math.PI / 180)].map((x) => x.toFixed(2)).join(' ')
  const slices = v.order.map((id, i) => {
    let col = i % COLORS.length
    if (i === k - 1 && col === 0) col = 1 // evita due spicchi uguali vicini
    const name = c.name(id)
    const dark = col === 1 || col === 3 || col === 4
    return `<path d="M100 100L${pt(i * step, 98)}A98 98 0 ${step > 180 ? 1 : 0} 1 ${pt((i + 1) * step, 98)}Z" fill="${COLORS[col]}"/>
      <text transform="rotate(${(i + 0.5) * step - 90} 100 100)" x="190" y="100" text-anchor="end" dominant-baseline="central" fill="${dark ? '#1d1a16' : '#fff'}" font-size="${k > 12 ? 8 : 11}">${esc(name.length > 11 ? `${name.slice(0, 10)}…` : name)}</text>`
  }).join('')
  const at = Math.max(0, v.order.indexOf(v.p))
  return `<div class="wheel ${c.ui.spinning ? 'go' : ''}" style="--stop:${1800 - (at + 0.5) * step}deg"><svg viewBox="0 0 200 200" aria-hidden="true">${slices}<circle cx="100" cy="100" r="17" fill="#7d5207"/><circle cx="100" cy="100" r="13" fill="#ffc53d"/><circle cx="96" cy="95" r="4" fill="#fff" opacity=".7"/></svg>${Array.from({ length: 16 }, (_, i) => `<i style="--a:${i * 22.5}deg;--d:${i % 2}"></i>`).join('')}</div>`
}
