import { act, drawFrom, esc, local, randInt } from '../util.js'
import { FACE } from '../art.js'
import { PEOPLE } from '../data/people.js'

function deal(s, used) {
  s.who = {}
  s.round = (s.round ?? 0) + 1
  // Mai due personaggi uguali nello stesso giro, anche quando l'elenco ricomincia.
  s.order.forEach((id) => { s.who[id] = PEOPLE[drawFrom(PEOPLE.map((_, i) => i).filter((i) => !Object.values(s.who).includes(PEOPLE[i])), used)] })
  s.done = []
  s.starter = s.order[randInt(s.order.length)]
}
export default {
  id: 'chisono', phones: 'tutti', name: 'Chi sono?', tag: 'Tutti sanno chi sei, tranne te', color: 'green',
  min: 2, max: 20,
  options: [],
  rules: () => `<p>Ognuno ha un personaggio, ma sul telefono vede solo quello <b>degli altri</b>.</p>
    <h4>Il turno</h4><ul><li>Fai una domanda da <b>sì o no</b> sul tuo personaggio: «Sono vivo?», «Sono un cartone animato?».</li><li>Risposta <b>sì</b>: fai un'altra domanda. Risposta <b>no</b>: tocca al prossimo.</li><li>Al posto della domanda puoi tentare un nome. Se sbagli, il turno finisce.</li></ul>
    <h4>Fine</h4><ul><li>L'amministratore segna chi indovina: a quel punto il nome compare anche sul suo telefono.</li><li>Gli altri continuano. Vince il primo, e l'ultimo rimasto paga una penitenza a scelta.</li></ul>
    <h4>Casi particolari</h4><ul><li><b>Risposta incerta</b>: si dice «in parte» e il turno continua.</li><li><b>Personaggio sconosciuto a chi deve rispondere</b>: chiedete a un altro o cercatelo online.</li><li><b>Segnato per errore</b>: l'amministratore tocca di nuovo il nome.</li><li><b>Senza telefono</b>: con «Passa il telefono» vedi i personaggi degli altri, mai il tuo.</li></ul>`,
  hostOnly: ['solve', 'again'],
  init(ids, opts, { used }) { const s = { order: ids, opts }; deal(s, used); return s },
  actions: {
    solve(s, a) {
      if (!s.order.includes(a.id)) return
      s.done = s.done.includes(a.id) ? s.done.filter((x) => x !== a.id) : [...s.done, a.id]
    },
    again(s, a, { used }) { if (s.order.length > 1) deal(s, used) },
  },
  leave(s, pid) {
    s.order = s.order.filter((id) => id !== pid)
    s.done = s.done.filter((id) => id !== pid)
    if (s.starter === pid && s.order.length) s.starter = s.order[0]
  },
  view(s, pid) {
    const who = {}
    for (const id of s.order) who[id] = id !== pid || s.done.includes(id) ? s.who[id] : null
    return { round: s.round, order: s.order, who, done: s.done, starter: s.starter }
  },
  render(v, c) {
    const n = c.who
    if (v.order.length < 2) return '<section class="card center"><h2>Partita finita</h2><p>Per continuare servono almeno 2 giocatori.</p></section>'
    // Dopo aver passato il telefono i personaggi restano coperti: chi lo restituisce non deve vedere il proprio.
    if (c.ui.hide) return `<section class="card center"><h2>Personaggi coperti</h2><p>Scoprili quando il telefono è di nuovo in mano tua.</p>${local('Mostra i personaggi', { hide: false }, 'main')}</section>`
    const mine = v.who[c.me]
    const head = v.order.includes(c.me) ? `<section class="card center"><p class="kicker">Tu sei</p><div class="portrait">${FACE(mine ? esc(mine) : null)}${mine ? `<b>${esc(mine)}</b>` : ''}</div>${mine ? `<p>Indovinato! Posizione ${v.done.indexOf(c.me) + 1}</p>` : ''}</section>` : ''
    return `${head}<p class="status">Inizia ${n(v.starter)}</p>
      <section class="panel"><h3>Gli altri sono</h3><ul class="seats people">${v.order.filter((id) => id !== c.me).map((id) => `<li class="${v.done.includes(id) ? 'solved' : ''}">${n(id)}${v.done.includes(id) ? '<em class="ok">indovinato</em>' : ''}<b>${esc(v.who[id])}</b></li>`).join('')}</ul></section>
      ${c.isHost ? `<section class="panel"><h3>Chi ha indovinato?</h3><div class="grid">${v.order.map((id) => act(n(id), { t: 'solve', id }, `player ${v.done.includes(id) ? 'good' : ''}`, `aria-pressed="${v.done.includes(id)}"`)).join('')}</div>${act('Nuovi personaggi', { t: 'again' }, 'main', 'data-confirm="Dare a tutti un nuovo personaggio?"')}</section>` : ''}`
  },
}
