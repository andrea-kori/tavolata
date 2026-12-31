// Pezzi di schermata usati da più giochi.
import { act, esc } from './util.js'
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
