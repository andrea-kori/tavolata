import { act, esc, local, shuffle } from '../util.js'
import { secretCard } from './impostore.js'
import { podium } from '../parts.js'

export const ROLES = {
  lupo: ['Lupo', 'Di notte scegli una vittima insieme agli altri lupi. Di giorno fai l’innocente.'],
  veggente: ['Veggente', 'Ogni notte indichi una persona e il narratore ti dice se è un lupo.'],
  guardia: ['Guardia', 'Ogni notte proteggi una persona dai lupi, ma non te stesso.'],
  medium: ['Medium', 'Ogni notte scopri se la persona mandata al rogo era un lupo.'],
  contadino: ['Contadino', 'Nessun potere: osserva, discuti e vota bene.'],
}
export function outcome(s) {
  const live = s.order.filter((id) => !s.dead.includes(id))
  const wolves = live.filter((id) => s.role[id] === 'lupo').length
  if (!wolves) return 'villaggio'
  return wolves >= live.length - wolves ? 'lupi' : null
}
export default {
  id: 'lupus', name: 'Lupi al villaggio', tag: 'Ruoli segreti e un narratore', color: 'violet',
  min: 6, max: 20,
  options: [
    { key: 'wolves', label: 'Lupi', def: 0, choices: [[0, 'Auto'], [1, '1'], [2, '2'], [3, '3'], [4, '4']] },
    { key: 'guardia', label: 'Guardia', def: true, choices: [[true, 'Sì'], [false, 'No']] },
    { key: 'medium', label: 'Medium', def: false, choices: [[true, 'Sì'], [false, 'No']] },
  ],
  rules: (o) => `<p>L'<b>amministratore fa il narratore</b>: non gioca, vede tutti i ruoli e guida la partita a voce. Servono almeno 5 giocatori oltre a lui.</p>
    <h4>I ruoli</h4><ul><li><b>Lupi</b>${o.wolves ? ` (${o.wolves})` : ' (circa uno ogni quattro giocatori)'}: si conoscono tra loro e ogni notte scelgono insieme una vittima. Con pochi giocatori l’app ne riduce il numero.</li><li><b>Veggente</b>: ogni notte indica una persona e scopre se è un lupo.</li>${o.guardia ? '<li><b>Guardia</b>: ogni notte protegge una persona, mai sé stessa e mai la stessa per due notti di fila.</li>' : ''}${o.medium ? '<li><b>Medium</b>: ogni notte scopre se l’ultima persona mandata al rogo era un lupo.</li>' : ''}<li><b>Contadini</b>: nessun potere, solo intuito.</li></ul>
    <h4>La notte</h4><ul><li>Tutti chiudono gli occhi. Il narratore chiama un ruolo alla volta seguendo i passi sullo schermo e risponde solo a cenni.</li><li>Chiama anche i ruoli già eliminati, altrimenti si capirebbe chi erano.</li>${o.guardia ? '<li>Se i lupi scelgono la persona protetta, quella notte non muore nessuno.</li>' : ''}<li>Se i lupi non si mettono d'accordo, non muore nessuno.</li></ul>
    <h4>Il giorno</h4><ul><li>Il narratore annuncia la vittima, senza dire il ruolo.</li><li>Si discute, poi ognuno vota una persona. La più votata va al rogo.</li><li><b>Parità</b>: si rivota solo tra i più votati. Se è ancora parità, nessuno va al rogo.</li></ul>
    <h4>Chi vince</h4><ul><li><b>Il villaggio</b> quando non restano lupi. <b>I lupi</b> quando sono almeno quanti gli altri. L'app avvisa il narratore.</li><li>Si vince in squadra, anche da eliminati.</li></ul>
    <h4>Casi particolari</h4><ul><li><b>Gli eliminati</b> non parlano, non votano e tengono segreto il ruolo.</li><li>Nessuno può mostrare la propria carta: il ruolo si dice solo a voce, e si può mentire.</li><li><b>Eliminato per errore</b>: il narratore tocca di nuovo il nome.</li></ul>`,
  hostOnly: ['kill', 'time', 'close'],
  init(ids, opts, { hostId }) {
    const order = ids.filter((id) => id !== hostId)
    const most = Math.floor((order.length - 1) / 2)
    const wolves = Math.min(most, opts.wolves || Math.max(1, Math.round(order.length / 4)))
    const deck = Array(wolves).fill('lupo')
    deck.push('veggente')
    if (opts.guardia) deck.push('guardia')
    if (opts.medium) deck.push('medium')
    while (deck.length < order.length) deck.push('contadino')
    const mixed = shuffle(deck)
    return { order, opts, role: Object.fromEntries(order.map((id, i) => [id, mixed[i]])), dead: [], gone: [], night: true, day: 1, over: false }
  },
  actions: {
    kill(s, a) {
      if (s.over || !s.order.includes(a.id) || s.gone?.includes(a.id)) return
      s.dead = s.dead.includes(a.id) ? s.dead.filter((x) => x !== a.id) : [...s.dead, a.id]
    },
    time(s) { if (s.over) return; s.night = !s.night; if (s.night) s.day++ },
    close(s) { if (outcome(s)) { s.result = outcome(s); s.over = true } },
  },
  // Chi esce non può tornare in gioco; a partita chiusa il risultato non cambia più.
  leave(s, pid) {
    if (s.over || !s.order.includes(pid)) return
    s.gone = [...(s.gone ?? []), pid]
    if (!s.dead.includes(pid)) s.dead.push(pid)
  },
  view(s, pid, { isHost }) {
    const all = isHost || s.over
    return {
      order: s.order, dead: s.dead, gone: s.gone ?? [], night: s.night, day: s.day, over: s.over, opts: s.opts,
      role: s.role[pid] ?? null, roles: all ? s.role : null,
      pack: s.role[pid] === 'lupo' ? s.order.filter((id) => s.role[id] === 'lupo' && id !== pid) : null,
      outcome: all ? s.result ?? outcome(s) : null,
      // Solo al narratore: l'ordine di questo elenco rivelerebbe i ruoli.
      present: isHost ? Object.keys(ROLES).filter((r) => Object.values(s.role).includes(r)) : null,
    }
  },
  render(v, c) {
    const n = c.who
    const seats = `<section class="panel"><h3>Il villaggio</h3><ul class="seats people">${v.order.map((id) => `<li class="${v.dead.includes(id) ? 'out' : ''}">${n(id)}<b>${v.roles ? ROLES[v.roles[id]][0] : v.dead.includes(id) ? 'eliminato' : 'in gioco'}</b></li>`).join('')}</ul></section>`
    if (v.over) {
      return `${podium(v.outcome === 'lupi' ? 'Vincono i lupi' : 'Vince il villaggio', [], c, v.outcome === 'lupi' ? 'wolf' : 'cup')}${seats}
        ${c.isHost ? act('Nuova partita', { room: 1, t: 'start', game: 'lupus', opts: v.opts }, 'main') : ''}`
    }
    const when = `<p class="banner ${v.night ? 'night' : 'day'}">${v.night ? 'Notte' : 'Giorno'} ${v.day}</p>`
    if (c.isHost) {
      if (c.ui.hide) return `${when}<section class="card center"><h2>Ruoli coperti</h2><p>Scoprili quando il telefono è di nuovo in mano al narratore.</p>${local('Sono il narratore', { hide: false }, 'main')}</section>`
      const call = [['lupo', 'Lupi: scelgono la vittima.'], ['veggente', 'Veggente: indica una persona. Rispondi con un cenno se è un lupo.'], ['guardia', 'Guardia: indica chi proteggere.'], ['medium', 'Medium: fai un cenno se l’ultimo al rogo era un lupo.']]
        .filter(([r]) => v.present.includes(r))
      return `${when}<section class="card"><p class="kicker">Tu fai il narratore</p>${v.night
        ? `<p>«Tutti chiudono gli occhi.» Poi chiama uno alla volta, anche i ruoli eliminati:</p><ol class="steps">${call.map((x) => `<li>${x[1]}</li>`).join('')}</ol>`
        : '<p>Annuncia chi è stato sbranato, fai discutere il villaggio e raccogli i voti per il rogo.</p>'}</section>
        ${v.outcome ? act(v.outcome === 'lupi' ? 'I lupi hanno vinto: chiudi e svela' : 'Il villaggio ha vinto: chiudi e svela', { t: 'close' }, 'main') : ''}
        <section class="panel"><h3>Tocca chi viene eliminato (o torna in gioco)</h3><div class="grid">${v.order.map((id) => act(`${n(id)}<small>${ROLES[v.roles[id]][0]}</small>`, { t: 'kill', id }, `player ${v.dead.includes(id) ? 'gone' : v.roles[id] === 'lupo' ? 'wolf' : ''}`, `aria-pressed="${v.dead.includes(id)}" ${v.gone.includes(id) ? 'disabled' : ''}`)).join('')}</div>
        ${act(v.night ? 'Passa al giorno' : 'Passa alla notte', { t: 'time' }, v.outcome ? '' : 'main')}</section>`
    }
    const r = v.role && ROLES[v.role]
    return `${when}${v.dead.includes(c.me) ? '<p class="note">Sei stato eliminato: resta in silenzio.</p>' : ''}
      ${secretCard(r && `<p class="kicker">Sei</p><h2 class="huge">${r[0]}</h2><p>${r[1]}</p>${v.pack?.length ? `<p>Con te: <b>${v.pack.map((id) => esc(c.name(id))).join(', ')}</b></p>` : ''}`, c)}${seats}`
  },
}
