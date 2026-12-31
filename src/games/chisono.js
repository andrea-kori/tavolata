import { act, drawFrom, esc, local, randInt, shuffle } from '../util.js'
import { FACE } from '../art.js'
import { PEOPLE } from '../data/people.js'

const same = (x) => x.toLowerCase().normalize('NFD').replace(/[^\p{L}\p{N}]/gu, '')
/** Quando hanno scritto tutti, ogni personaggio va a caso a un altro: mai a chi l'ha scritto. */
function assign(s) {
  if (s.phase !== 'write' || s.order.length < 2 || !s.order.every((id) => s.texts[id])) return
  let to
  do to = shuffle(s.order); while (to.some((id, i) => id === s.order[i]))
  s.who = Object.fromEntries(s.order.map((id, i) => [to[i], s.texts[id]]))
  s.texts = {}
  s.phase = 'play'
}
const random = (s, used) => PEOPLE[drawFrom(PEOPLE.map((_, i) => i).filter((i) => !Object.values({ ...s.who, ...s.texts }).some((x) => same(x) === same(PEOPLE[i]))), used)]
function deal(s, used) {
  s.who = {}
  s.texts = {}
  s.clash = null
  s.round = (s.round ?? 0) + 1
  if (s.opts.names === 'nostri') {
    Object.assign(s, { phase: 'write', done: [], starter: s.order[randInt(s.order.length)] })
    return
  }
  s.phase = 'play'
  // Mai due personaggi uguali nello stesso giro, anche quando l'elenco ricomincia.
  s.order.forEach((id) => { s.who[id] = random(s, used) })
  s.done = []
  s.starter = s.order[randInt(s.order.length)]
}
export default {
  id: 'chisono', phones: 'tutti', name: 'Chi sono?', tag: 'Tutti sanno chi sei, tranne te', color: 'green',
  min: 2, max: 20,
  options: [{ key: 'names', label: 'Chi sceglie i personaggi', def: 'caso', choices: [['caso', 'Nomi casuali'], ['nostri', 'Li scriviamo noi']] }],
  rules: (o) => `<p>Ognuno ha un personaggio, ma sul telefono vede solo quello <b>degli altri</b>.</p>
    <h4>I personaggi</h4>${o.names === 'nostri' ? '<ul><li>Ognuno scrive <b>in segreto</b> un personaggio: famoso, inventato o uno di voi, basta che lo conoscano tutti.</li><li>Quando hanno scritto tutti, l’app li distribuisce <b>a caso</b>. A nessuno capita il proprio e nessuno sa prima a chi andrà.</li><li>Chi è senza telefono scrive su quello dell’amministratore, che poi si copre.</li><li>Finché manca qualcuno si può cambiare idea.</li><li>Se due scrivono lo stesso personaggio, il secondo ne sceglie un altro.</li><li>Se qualcuno non ha idee, l’amministratore può farne mettere uno a caso all’app.</li></ul>' : '<p>Li sceglie l’app a caso. Per deciderli voi, scegli «Li scriviamo noi» prima di iniziare.</p>'}
    <h4>Il turno</h4><ul><li>Fai una domanda da <b>sì o no</b> sul tuo personaggio: «Sono vivo?», «Sono un cartone animato?».</li><li>Risposta <b>sì</b>: fai un'altra domanda. Risposta <b>no</b>: tocca al prossimo.</li><li>Al posto della domanda puoi tentare un nome. Se sbagli, il turno finisce.</li></ul>
    <h4>Fine</h4><ul><li>L'amministratore segna chi indovina: a quel punto il nome compare anche sul suo telefono.</li><li>Gli altri continuano. Vince il primo, e l'ultimo rimasto paga una penitenza a scelta.</li></ul>
    <h4>Casi particolari</h4><ul><li><b>Risposta incerta</b>: si dice «in parte» e il turno continua.</li><li><b>Personaggio sconosciuto a chi deve rispondere</b>: chiedete a un altro o cercatelo online.</li><li><b>Segnato per errore</b>: l'amministratore tocca di nuovo il nome.</li><li><b>Senza telefono</b>: con «Passa il telefono» vedi i personaggi degli altri, mai il tuo.</li></ul>`,
  hostOnly: ['solve', 'again', 'fill'],
  init(ids, opts, { used }) { const s = { order: ids, opts }; deal(s, used); return s },
  actions: {
    write(s, a, { pid }) {
      if (s.phase !== 'write' || !s.order.includes(pid) || typeof a.text !== 'string') return
      const text = a.text.replace(/\s+/g, ' ').trim().slice(0, 40)
      if (!same(text)) return
      s.clash = null
      if (s.order.some((id) => id !== pid && s.texts[id] && same(s.texts[id]) === same(text))) { s.clash = pid; return }
      s.texts[pid] = text
      assign(s)
    },
    rewrite(s, a, { pid }) { if (s.phase === 'write') delete s.texts[pid] },
    /** Mette un personaggio a caso per chi non ha ancora scritto. */
    fill(s, a, { used }) {
      if (s.phase !== 'write') return
      for (const id of s.order) s.texts[id] ??= random(s, used)
      assign(s)
    },
    solve(s, a) {
      if (s.phase !== 'play' || !s.order.includes(a.id)) return
      s.done = s.done.includes(a.id) ? s.done.filter((x) => x !== a.id) : [...s.done, a.id]
    },
    again(s, a, { used }) { if (s.order.length > 1) deal(s, used) },
  },
  leave(s, pid) {
    s.order = s.order.filter((id) => id !== pid)
    s.done = s.done.filter((id) => id !== pid)
    delete s.texts[pid]
    if (s.clash === pid) s.clash = null
    if (s.starter === pid && s.order.length) s.starter = s.order[0]
    assign(s)
  },
  view(s, pid) {
    if (s.phase === 'write') return { round: s.round, phase: s.phase, order: s.order, opts: s.opts, wrote: s.order.filter((id) => s.texts[id]), text: s.texts[pid] ?? null, clash: s.clash === pid }
    // Chi guarda soltanto vede solo i personaggi già indovinati.
    const plays = s.order.includes(pid), who = {}
    for (const id of s.order) who[id] = (plays && id !== pid) || s.done.includes(id) ? s.who[id] : null
    return { round: s.round, phase: s.phase, opts: s.opts, order: s.order, who, done: s.done, starter: s.starter }
  },
  render(v, c) {
    const n = c.who
    if (v.order.length < 2) return '<section class="card center"><h2>Partita finita</h2><p>Per continuare servono almeno 2 giocatori.</p></section>'
    if (v.phase === 'write') {
      const missing = v.order.filter((id) => !v.wrote.includes(id))
      const mine = !v.order.includes(c.me) ? '<section class="card center"><h2>Stai guardando</h2><p>Entrerai dalla prossima partita.</p></section>'
        : v.wrote.includes(c.me) ? `<section class="card center"><h2>Personaggio scritto</h2><p>Andrà a caso a un altro giocatore. Tienilo segreto!</p>${c.ui.mine && v.text ? `<h2>${esc(v.text)}</h2>` : ''}</section><div class="pair">${v.text && !c.ui.mine ? local('Rivedi', { mine: true }, 'tiny') : ''}${act('Cambia personaggio', { t: 'rewrite' }, 'tiny')}</div>`
          : c.ui.draft && !c.ui.writing ? `<section class="card center"><h2>Testo coperto</h2><p>Hai lasciato un personaggio a metà.</p></section>${local('Riprendi a scrivere', { writing: true }, 'main big')}`
          : `<form data-form="game" data-t="write" class="panel join"><label for="hero-${c.me}-${v.round}">Scrivi un personaggio, senza farlo vedere</label><div><input id="hero-${c.me}-${v.round}" maxlength="40" value="${esc(c.ui.draft ?? '')}" autocomplete="off" placeholder="Famoso, inventato, uno di voi…"></div>${v.clash ? '<p class="note">L’ha già scritto un altro: scegline uno diverso.</p>' : ''}<button class="btn main big">Fatto</button></form>`
      return `${mine}<section class="panel"><h3>${missing.length === 1 ? 'Manca un personaggio' : `Mancano ${missing.length} personaggi`}</h3><ul class="seats">${v.order.map((id) => `<li>${n(id)}<em class="${v.wrote.includes(id) ? 'ok' : ''}">${v.wrote.includes(id) ? 'pronto' : 'sta scrivendo'}</em></li>`).join('')}</ul></section>
        ${c.isHost ? act('Metti un nome a caso a chi manca', { t: 'fill' }, 'quiet', 'data-confirm="Far scegliere all’app per chi non ha ancora scritto?"') : ''}`
    }
    if (!v.order.includes(c.me)) return `<section class="card center"><h2>Stai guardando</h2><p>I personaggi li vedono solo i giocatori. Entrerai dalla prossima partita.</p></section><section class="panel"><ul class="seats people">${v.order.map((id) => `<li class="${v.done.includes(id) ? 'solved' : ''}">${n(id)}${v.who[id] ? `<em class="ok">indovinato</em><b>${esc(v.who[id])}</b>` : ''}</li>`).join('')}</ul></section>`
    // Dopo aver passato il telefono i personaggi restano coperti: chi lo restituisce non deve vedere il proprio.
    if (c.ui.hide) return `<section class="card center"><h2>Personaggi coperti</h2><p>Scoprili quando il telefono è di nuovo in mano tua.</p>${local('Mostra i personaggi', { hide: false }, 'main')}</section>`
    const mine = v.who[c.me]
    const head = v.order.includes(c.me) ? `<section class="card center"><p class="kicker">Tu sei</p><div class="portrait">${FACE(mine ? esc(mine) : null)}${mine ? `<b>${esc(mine)}</b>` : ''}</div>${mine ? `<p>Indovinato! Posizione ${v.done.indexOf(c.me) + 1}</p>` : ''}</section>` : ''
    return `${head}<p class="status">Inizia ${n(v.starter)}</p>
      <section class="panel"><h3>Gli altri sono</h3><ul class="seats people">${v.order.filter((id) => id !== c.me).map((id) => `<li class="${v.done.includes(id) ? 'solved' : ''}">${n(id)}${v.done.includes(id) ? '<em class="ok">indovinato</em>' : ''}<b>${esc(v.who[id])}</b></li>`).join('')}</ul></section>
      ${c.isHost ? `<section class="panel"><h3>Chi ha indovinato?</h3><div class="grid">${v.order.map((id) => act(n(id), { t: 'solve', id }, `player ${v.done.includes(id) ? 'good' : ''}`, `aria-pressed="${v.done.includes(id)}"`)).join('')}</div>${act('Nuovi personaggi', { t: 'again' }, 'main', 'data-confirm="Dare a tutti un nuovo personaggio?"')}</section>` : ''}`
  },
}
