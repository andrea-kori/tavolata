// Pezzi di schermata usati da più giochi.
import { act, esc, local } from './util.js'
import { card } from './cards.js'
import { ICON } from './art.js'

export const geese = (n) => `${n} ${n === 1 ? 'oca' : 'oche'}`

/** Classifica: meno oche si hanno, più si è in alto. */
export function ranking(order, score, c) {
  const list = [...order].sort((a, b) => score[a] - score[b])
  const max = Math.max(1, ...order.map((id) => score[id]))
  return `<ol class="rank">${list.map((id) => {
    const place = !order.some((x) => score[x]) ? '·' : 1 + order.filter((x) => score[x] < score[id]).length
    return `<li class="${place === 1 ? 'first' : ''}"><b class="place">${place}</b>${c.who(id)}<span class="meter"><i style="width:${(score[id] / max) * 100}%"></i></span><b class="pts">${score[id]}</b><i class="goose">${ICON.goose}</i></li>`
  }).join('')}</ol>`
}
/** Schermata finale con i protagonisti. */
export function podium(title, ids, c, icon = 'cup') {
  return `<section class="final"><div class="medal">${ICON[icon]}</div><p>${esc(title)}</p>${ids.length ? `<h2>${ids.map((id) => esc(c.name(id))).join(' e ')}</h2>` : ''}</section>`
}
/** Allunga la partita in corso, o la riapre se è finita. */
export const extender = (what) => `<div class="pair">${act(`+10 ${what}`, { t: 'extend', n: 10 }, 'good')}${act('Senza limite', { t: 'extend', n: 0 })}</div>`

/** Classifica dei giochi in cui vince chi ha più punti. */
export function leaders(order, score, c, title = 'Classifica') {
  const list = [...order].sort((a, b) => score[b] - score[a])
  return `<section class="panel"><h3>${title}</h3><ol class="rank">${list.map((id) => {
    const place = order.some((x) => score[x]) ? 1 + order.filter((x) => score[x] > score[id]).length : '·'
    return `<li class="${place === 1 ? 'first' : ''}"><b class="place">${place}</b>${c.who(id)}<b class="pts ${score[id] < 0 ? 'minus' : ''}">${score[id] < 0 ? `−${-score[id]}` : score[id]}</b></li>`
  }).join('')}</ol></section>`
}

/* ---------- Giochi di carte ---------- */
export const teamNames = (team, c) => team.map((id) => esc(c.name(id))).join(' e ')
export const teamScore = (v, c, title = 'Punti') => `<section class="panel"><h3>${title}${v.opts.goal ? `, si vince a ${v.opts.goal}` : ''}</h3><ol class="rank">${v.teams.map((t, i) => `<li class="${v.score[i] && v.score[i] === Math.max(...v.score) ? 'first' : ''}"><span class="squadra">${t.map((id) => c.who(id)).join('')}</span><b class="pts">${v.score[i]}</b></li>`).join('')}</ol></section>`
/** Chi è al tavolo, quante carte ha e a chi tocca. */
export const cardSeats = (v, c) => `<ul class="posti still">${v.order.map((id) => `<li class="${v.now === id ? 'tocca' : ''}">${c.who(id)}<small>${v.left[id]} ${v.left[id] === 1 ? 'carta' : 'carte'}</small></li>`).join('')}</ul>`
/** Le carte in mano: si toccano per sceglierle, si coprono quando il telefono cambia mano. */
export function hand(v, c, sel) {
  if (!v.mine) return '<p class="wait">Stai guardando la partita.</p>'
  if (c.ui.hide) return `<section class="mano still"><div class="ventaglio">${v.mine.map(() => '<i class="dorso"></i>').join('')}</div>${c.due ? '' : local('Guarda le tue carte', { hide: false }, 'main')}</section>`
  const turn = v.now === c.me
  return `<section class="mano still ${turn ? 'mia' : ''}"><p class="turno">${turn ? (sel === null ? 'Tocca a te: scegli una carta' : 'Conferma o scegline un’altra') : `Tocca a ${c.who(v.now)}`}</p>
    <div class="ventaglio">${v.mine.map((x) => `<button data-ui="${esc(JSON.stringify({ sel: x }))}" class="${x === sel ? 'scelta' : ''}" aria-pressed="${x === sel}" ${turn ? '' : 'disabled'}>${card(x)}</button>`).join('')}</div></section>`
}
