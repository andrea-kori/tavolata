import { duelGame } from './duel.js'

const W = 7, H = 6
export const lineAt = (b, cell, w = W, h = H, need = 4) => {
  const x = cell % w, y = Math.floor(cell / w)
  for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
    const run = [cell]
    for (const s of [1, -1]) for (let i = 1; ; i++) {
      const nx = x + dx * i * s, ny = y + dy * i * s
      if (nx < 0 || ny < 0 || nx >= w || ny >= h || b[ny * w + nx] !== b[cell]) break
      run.push(ny * w + nx)
    }
    if (run.length >= need) return run
  }
  return null
}
export default duelGame({
  id: 'forza4', name: 'Forza 4', tag: 'Quattro in fila e hai vinto', color: 'cyan', size: W * H,
  /** La pedina cade nella prima casella libera dal basso. */
  place(s, col) {
    if (col < 0 || col >= W) return null
    for (let y = H - 1; y >= 0; y--) if (s.board[y * W + col] === null) return y * W + col
    return null
  },
  winLine: (b, cell) => lineAt(b, cell),
  ruleText: () => `<p>A turno fate cadere una pedina in una colonna. Vince chi ne mette <b>quattro in fila</b>.</p>
    <h4>Il turno</h4><ul><li>Tocca una colonna: la pedina scende fino al primo posto libero.</li><li>La fila può essere orizzontale, verticale o diagonale. Anche più di quattro va bene.</li><li>In una colonna piena non si può giocare.</li><li>Se la griglia si riempie senza quattro in fila è pareggio.</li></ul>`,
  board: (v, { mine, moved, send }) => `<section class="griglia still ${mine ? '' : 'ferma'}">${Array.from({ length: W }, (_, x) => `<button data-act="${send(x)}" aria-label="Colonna ${x + 1}" ${mine && v.board[x] === null ? '' : 'disabled'}>${Array.from({ length: H }, (_, y) => {
    const i = y * W + x, p = v.board[i]
    return `<i class="buco">${p === null ? '' : `<i class="pezzo p${p} ${v.line?.includes(i) ? 'linea' : ''} ${moved && v.moves.at(-1) === i ? 'cade' : ''}" style="--y:${y + 1}"></i>`}</i>`
  }).join('')}</button>`).join('')}</section>`,
})
