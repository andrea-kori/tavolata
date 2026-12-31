import { duelGame } from './duel.js'
import { lineAt } from './forza4.js'

const X = '<svg viewBox="0 0 40 40"><path d="M9 9l22 22M31 9 9 31"/></svg>', O = '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="12"/></svg>'
const endless = (o) => o.mode === 'infinito'
export default duelGame({
  id: 'tris', name: 'Tris', tag: 'Classico o infinito, senza pareggi', color: 'lime', size: 9,
  extra: [{ key: 'mode', label: 'Versione', def: 'infinito', choices: [['infinito', 'Infinito'], ['classico', 'Classico']] }],
  place(s, i) {
    if (i < 0 || i > 8 || s.board[i] !== null) return null
    if (endless(s.opts)) {
      const own = s.moves.filter((m, k) => (s.moves.length - k) <= 6 && s.board[m] === s.turnOf)
      if (own.length >= 3) s.board[own[0]] = null
    }
    return i
  },
  winLine: (b, cell) => lineAt(b, cell, 3, 3, 3),
  ruleText: (o) => `<p>A turno mettete il vostro segno in una casella. Vince chi ne mette <b>tre in fila</b>, anche in diagonale.</p>
    ${endless(o) ? '<h4>Tris infinito</h4><ul><li>Ognuno può avere <b>solo tre segni</b> sul tavolo.</li><li>Quando metti il quarto, il tuo segno più vecchio sparisce. È quello sbiadito.</li><li>La casella del segno che sta per sparire è ancora occupata: non puoi giocarci in quel turno.</li><li>Così non finisce mai in pareggio.</li></ul>' : '<h4>Tris classico</h4><ul><li>I segni restano fino alla fine.</li><li>Se le nove caselle si riempiono senza un tris è pareggio.</li></ul>'}`,
  board(v, { mine, moved, send }) {
    const own = endless(v.opts) && v.phase === 'play' ? v.moves.filter((m, k) => v.moves.length - k <= 6 && v.board[m] === v.side) : []
    const old = own.length >= 3 ? own[0] : -1
    return `<section class="tris still ${mine ? '' : 'ferma'}">${v.board.map((p, i) => `<button data-act="${send(i)}" aria-label="Casella ${i + 1}${p === null ? '' : p ? ', cerchio' : ', croce'}" class="${p === null ? '' : `s${p}`} ${v.line?.includes(i) ? 'linea' : ''} ${i === old ? 'vecchio' : ''} ${moved && v.moves.at(-1) === i ? 'nuovo' : ''}" ${mine && p === null ? '' : 'disabled'}>${p === null ? '' : p ? O : X}</button>`).join('')}</section>`
  },
})
