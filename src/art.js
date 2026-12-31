// Illustrazioni vettoriali: piccole, nitide e senza immagini da scaricare.
import { card } from './cards.js'
const svg = (body, box = 24) => `<svg viewBox="0 0 ${box} ${box}" aria-hidden="true">${body}</svg>`
const line = (d) => svg(`<path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`)
const fill = (d) => svg(`<path d="${d}" fill="currentColor" fill-rule="evenodd"/>`)

export const ICON = {
  corpo: fill('M12 21S3 15.2 3 8.8A4.8 4.8 0 0 1 12 6.5a4.8 4.8 0 0 1 9 2.3C21 15.2 12 21 12 21Z'),
  spettacolo: fill('M9 3v11.2A3.8 3.8 0 1 0 11 17.5V8h7v4.2A3.8 3.8 0 1 0 20 15.5V3Z'),
  mondo: line('M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18M12 3c3 3 3.5 6 3.5 9s-.5 6-3.5 9c-3-3-3.5-6-3.5-9S9 6 12 3Z'),
  scienza: line('M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3M7.5 15h9'),
  sport: line('M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H3.5c0 3 1.5 5 4 5M17 6h3.5c0 3-1.5 5-4 5M12 14v4M8 21h8M9.5 18h5'),
  storia: line('M3 9l9-6 9 6H3ZM5 20h14M3.5 21.5h17M6.5 9v11M12 9v11M17.5 9v11'),
  curiosita: line('M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.7.5 1 1.3 1 2.1h5c0-.8.3-1.6 1-2.1A6 6 0 0 0 12 3Z'),
  rules: line('M4 5.5C6.5 4 9.5 4 12 6c2.5-2 5.5-2 8-.5V19c-2.5-1.5-5.5-1.5-8 .5-2.5-2-5.5-2-8-.5V5.5ZM12 6v13.5'),
  edit: line('M4 20l1-4.5L16.5 4a2 2 0 0 1 3 0l.5.5a2 2 0 0 1 0 3L8.5 19ZM14.5 6l3.5 3.5'),
  swap: line('M4 8h14l-3.5-3.5M20 16H6l3.5 3.5'),
  people: line('M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 6.3M18 14.8c2.2.8 3.5 2.6 3.5 5.2'),
  back: line('M15 5l-7 7 7 7'),
  goose: fill('M6.5 3A3.5 3.5 0 0 0 3.2 5.5L1 7l3 .8c.3 1.4.8 2.7.8 4.2C4.8 17 8 20 13 20c5.5 0 9-3.5 10-9-2.5 2-5 2-7.5 1-3-1.2-5.3-1-5.3-3.5V6.5A3.5 3.5 0 0 0 6.5 3Z'),
  cup: fill('M6 2h12v2h4v3a5 5 0 0 1-4.7 5A6 6 0 0 1 13 15.9V19h4v3H7v-3h4v-3.1A6 6 0 0 1 6.7 12 5 5 0 0 1 2 7V4h4V2Zm0 4H4v1a3 3 0 0 0 2 2.8V6Zm12 0v3.8A3 3 0 0 0 20 7V6h-2Z'),
  mask: fill('M2 7c3-1.5 6.5-1 10 1 3.5-2 7-2.5 10-1 .5 6-2 10.5-6 10.5-2 0-3-1.5-4-1.5s-2 1.5-4 1.5C4 17.5 1.5 13 2 7Zm4.5 3.5C7.5 13 9 13.5 10.5 13c-.5-2-2-3-4-2.5Zm11 0c-2-.5-3.5.5-4 2.5 1.5.5 3 0 4-2.5Z'),
  bevuta: fill('M5 2h14l-1.7 18.3A2 2 0 0 1 15.3 22H8.7a2 2 0 0 1-2-1.7L5 2Zm2.3 2 .3 4h8.8l.3-4H7.3Z'),
  penitenza: fill('M13.5 1 4 13.5h6.5L9 23l10.5-13.5H13L13.5 1Z'),
  sfida: fill('M8 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm8 0a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM1 20c0-4 3-6.5 7-6.5 1.6 0 3 .4 4 1.1 1-.7 2.4-1.1 4-1.1 4 0 7 2.5 7 6.5H1Z'),
  regola: fill('M12 1a11 11 0 1 0 0 22 11 11 0 0 0 0-22Zm-1.2 5h2.4v5.5l4 2.4-1.2 2-5.2-3.1V6Z'),
  pausa: fill('M12 1.5S4.5 10 4.5 15a7.5 7.5 0 0 0 15 0C19.5 10 12 1.5 12 1.5Z'),
  chat: line('M4 20l1.3-4A8 8 0 1 1 8.5 19L4 20ZM9 10.5h6M9 13.5h4'),
  scan: line('M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 8h3v3H8ZM13 13h3v3h-3ZM13.5 9.5h2M9.5 14v2'),
  intrattenimento: line('M3 5h18v14H3ZM3 9h18M3 15h18M7.5 5v4M7.5 15v4M12 5v4M12 15v4M16.5 5v4M16.5 15v4'),
  animali: fill('M12 11.5c-3.5 0-6.5 3.2-6.5 6 0 1.9 1.5 3 3.2 3 1.3 0 2-.6 3.3-.6s2 .6 3.3.6c1.7 0 3.2-1.1 3.2-3 0-2.8-3-6-6.5-6ZM5 8.5a2 2.6 0 1 0 0 5.2 2 2.6 0 0 0 0-5.2Zm14 0a2 2.6 0 1 0 0 5.2 2 2.6 0 0 0 0-5.2ZM9 3.5a2 2.8 0 1 0 0 5.6 2 2.8 0 0 0 0-5.6Zm6 0a2 2.8 0 1 0 0 5.6 2 2.8 0 0 0 0-5.6Z'),
  matematica: line('M5 7h6M8 4v6M14 7h6M5.5 15.5l5 5M10.5 15.5l-5 5M14 16.5h6M14 20h6'),
  calcio: line('M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 8l3.8 2.8-1.5 4.4H9.7l-1.5-4.4L12 8ZM12 3v5M20.5 9.5l-4.7 1.3M17.3 19.3l-3-4.1M6.7 19.3l3-4.1M3.5 9.5l4.7 1.3'),
  geografia: line('M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18M12 3c3 3 3.5 6 3.5 9s-.5 6-3.5 9c-3-3-3.5-6-3.5-9S9 6 12 3Z'),
  natura: line('M5 19C4 10 9 4 20 4c0 11-6 16-15 15ZM5 19c2-5 5-8 9-10M5 19l-1.5 2'),
  informatica: line('M3 5h18v11H3ZM9 20h6M12 16v4M8.5 8.5l-2 2 2 2M15.5 8.5l2 2-2 2'),
  logica: line('M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.7.5 1 1.3 1 2.1h5c0-.8.3-1.6 1-2.1A6 6 0 0 0 12 3Z'),
  numeri: line('M9 4 7 20M17 4l-2 16M4 9h17M3 15h17'),
  trabocchetto: fill('M12 2 1 21h22L12 2Zm-1.2 7h2.4v6h-2.4V9Zm0 7.5h2.4v2.3h-2.4v-2.3Z'),
  mano: line('M8 13V6.5a1.5 1.5 0 0 1 3 0V11V4.5a1.5 1.5 0 0 1 3 0V11V6a1.5 1.5 0 0 1 3 0v8.5a6.5 6.5 0 0 1-6.5 6.5c-3 0-4.5-1.5-6-4l-2-3.5c-.8-1.6 1.2-2.8 2.3-1.5L8 14'),
  'm-azioni': line('M13 5.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM9 21l3-6-3-3 2.5-5L15 9.5 18 10M11.5 7 7 8.5 5.5 12M12 15l3.5 2.5L16 21'),
  'm-scene': line('M4 5h16v11H4ZM8 20h8M12 16v4M9 9l5 2.5L9 14Z'),
  'm-mestieri': line('M3 8h18v12H3ZM9 8V4h6v4M3 13h18'),
  'm-oggetti': line('M4 8l8-4 8 4v8l-8 4-8-4ZM4 8l8 4 8-4M12 12v8'),
  'm-animali': fill('M12 11.5c-3.5 0-6.5 3.2-6.5 6 0 1.9 1.5 3 3.2 3 1.3 0 2-.6 3.3-.6s2 .6 3.3.6c1.7 0 3.2-1.1 3.2-3 0-2.8-3-6-6.5-6ZM5 8.5a2 2.6 0 1 0 0 5.2 2 2.6 0 0 0 0-5.2Zm14 0a2 2.6 0 1 0 0 5.2 2 2.6 0 0 0 0-5.2ZM9 3.5a2 2.8 0 1 0 0 5.6 2 2.8 0 0 0 0-5.6Zm6 0a2 2.8 0 1 0 0 5.6 2 2.8 0 0 0 0-5.6Z'),
  'm-sport': line('M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H3.5c0 3 1.5 5 4 5M17 6h3.5c0 3-1.5 5-4 5M12 14v4M8 21h8M9.5 18h5'),
  'm-film': line('M3 9h18v11H3ZM3 9l2-5 16 1-1 4M9 4.5 8 9M15 5l-1 4'),
  classico: line('M5 12.5l4.5 4.5L19 7.5'),
  uno: line('M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM5 21c0-4.5 3-7 7-7s7 2.5 7 7'),
  doppio: line('M3 3h8M3 21h8M4 3c0 5 6 6 6 9s-6 4-6 9M10 3c0 5-6 6-6 9s6 4 6 9M13 3h8M13 21h8M14 3c0 5 6 6 6 9s-6 4-6 9M20 3c0 5-6 6-6 9s6 4 6 9'),
  statua: line('M12 8a2.8 2.8 0 1 0 0-5.6A2.8 2.8 0 0 0 12 8ZM8 17v-4.5a4 4 0 0 1 8 0V17M5 21.5h14M7 17.5h10v4H7Z'),
  dentro: fill('M8 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm8 0a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM1 20c0-4 3-6.5 7-6.5 1.6 0 3 .4 4 1.1 1-.7 2.4-1.1 4-1.1 4 0 7 2.5 7 6.5H1Z'),
  indovinello: line('M8 8.5a4 4 0 1 1 5.5 3.7c-1 .5-1.5 1.2-1.5 2.3v.5M12 19.5v.1'),
}

const D = '#1d1a16', P = '#fff6e0', R = '#e2472f', Y = '#ffc53d', B = '#3f7bd1'
/** Faccia con il bigliettino in fronte. */
export const FACE = (word) => `<svg viewBox="0 0 200 190" role="img" aria-label="${word ?? 'Personaggio nascosto'}"><circle cx="100" cy="112" r="74" fill="#f6c795"/><path d="M27 104C22 48 60 26 100 26s78 22 73 78c-10-22-24-32-40-36H67c-16 4-30 14-40 36Z" fill="#5b3420"/><circle cx="72" cy="122" r="8" fill="${D}"/><circle cx="128" cy="122" r="8" fill="${D}"/><circle cx="75" cy="119" r="2.5" fill="#fff"/><circle cx="131" cy="119" r="2.5" fill="#fff"/><path d="M76 150c14 13 34 13 48 0" fill="none" stroke="${D}" stroke-width="6" stroke-linecap="round"/><circle cx="52" cy="142" r="9" fill="#ee8d72" opacity=".6"/><circle cx="148" cy="142" r="9" fill="#ee8d72" opacity=".6"/><g transform="rotate(-3 100 74)"><rect x="42" y="46" width="116" height="56" rx="6" fill="#000" opacity=".2" transform="translate(0 4)"/><rect x="42" y="46" width="116" height="56" rx="6" fill="${Y}"/><path d="M42 58h116" stroke="#e0a41c" stroke-width="3"/>${word ? '' : `<text x="100" y="96" font-size="42" font-family="Lilita One" text-anchor="middle" fill="${D}">?</text>`}</g></svg>`
/** Bussolotto di cuoio per i dadi. */
export const CUP = `<svg viewBox="0 0 200 180" aria-hidden="true"><ellipse cx="100" cy="162" rx="84" ry="14" fill="#000" opacity=".28"/>
  <path d="M52 22h96l22 128c2 12-142 12-140 0Z" fill="#8a4a24"/><path d="M52 22h34L74 157c-26-1-45-4-44-9Z" fill="#a65e31"/><path d="M130 22h18l22 128c1 4-14 7-32 8Z" fill="#6b3517"/>
  <ellipse cx="100" cy="22" rx="48" ry="11" fill="#b96d3b"/><path d="M45 60h110l3 16H42Z" fill="${Y}"/><path d="M45 60h36l-2 16H42Z" fill="#ffdc85"/>
  <path d="M100 92l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2Z" fill="${Y}"/><path d="M35 142c30 9 100 9 130 0" fill="none" stroke="#d99a6c" stroke-width="2.5" stroke-dasharray="6 5"/></svg>`
const dieArt = (x, y, r, s, dots, c = P) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="${-s}" y="${-s + 4}" width="${2 * s}" height="${2 * s}" rx="${s * 0.35}" fill="#000" opacity=".25"/><rect x="${-s}" y="${-s}" width="${2 * s}" height="${2 * s}" rx="${s * 0.35}" fill="${c}"/>${dots.map(([a, b]) => `<circle cx="${a * s}" cy="${b * s}" r="${s * 0.18}" fill="${D}"/>`).join('')}</g>`
const five = [[-.5, -.5], [.5, -.5], [0, 0], [-.5, .5], [.5, .5]]
const three = [[-.5, -.5], [0, 0], [.5, .5]]
/** Copertina con due carte vere. */
const fan = (...cards) => `<span class="mazzetto" aria-hidden="true">${cards.map((c) => card(c)).join('')}</span>`
export const COVER = {
  mimo: svg(`<ellipse cx="55" cy="101" rx="36" ry="7" fill="#000" opacity=".22"/><path d="M20 98c2-20 16-26 35-26s33 6 35 26Z" fill="#fff"/><path d="M22 90h66M26 82h58" stroke="${D}" stroke-width="5"/><circle cx="55" cy="46" r="29" fill="${P}"/><path d="M27 34C28 12 82 12 83 34c-16-7-40-7-56 0Z" fill="${D}"/><circle cx="78" cy="14" r="5" fill="${R}"/><path d="M43 38v14M67 38v14" stroke="${D}" stroke-width="3" stroke-linecap="round"/><circle cx="43" cy="45" r="4.5" fill="${D}"/><circle cx="67" cy="45" r="4.5" fill="${D}"/><path d="M45 59c5 6 15 6 20 0" fill="none" stroke="${R}" stroke-width="5" stroke-linecap="round"/><g fill="#fff" stroke="${D}" stroke-width="2.5"><path d="M5 60c0-9 14-9 14 0v12c0 7-14 7-14 0Z"/><path d="M91 60c0-9 14-9 14 0v12c0 7-14 7-14 0Z"/></g>`, 110),
  parole: svg(`<ellipse cx="55" cy="101" rx="38" ry="7" fill="#000" opacity=".22"/><g transform="rotate(-7 55 55)"><rect x="21" y="8" width="68" height="90" rx="10" fill="#c9af76"/><rect x="21" y="5" width="68" height="90" rx="10" fill="${P}"/><path d="M21 15a10 10 0 0 1 10-10h48a10 10 0 0 1 10 10v14H21Z" fill="#c2255c"/><rect x="33" y="13" width="44" height="8" rx="4" fill="#fff"/>${[40, 51, 62, 73, 84].map((y, i) => `<path d="M${36 + (i % 2) * 4} ${y}h${38 - (i % 2) * 8}" stroke="${D}" stroke-width="5" stroke-linecap="round"/>`).join('')}</g><circle cx="83" cy="80" r="19" fill="${R}" stroke="#fff" stroke-width="4"/><path d="M75 72l16 16M91 72 75 88" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`, 110),
  forza4: svg(`<ellipse cx="55" cy="99" rx="44" ry="8" fill="#000" opacity=".22"/><rect x="11" y="16" width="88" height="76" rx="12" fill="#1f56b8"/><rect x="11" y="16" width="88" height="68" rx="12" fill="#2f73dd"/><circle cx="25" cy="30" r="7" fill="#0f2f6e"/><circle cx="45" cy="30" r="7" fill="#0f2f6e"/><circle cx="65" cy="30" r="7" fill="#0f2f6e"/><circle cx="25" cy="50" r="7" fill="#0f2f6e"/><circle cx="45" cy="50" r="7" fill="#0f2f6e"/><circle cx="85" cy="50" r="7" fill="#0f2f6e"/><circle cx="65" cy="50" r="7" fill="#ffc53d"/><circle cx="25" cy="70" r="7" fill="#ffc53d"/><circle cx="85" cy="70" r="7" fill="#ffc53d"/><circle cx="85" cy="30" r="7" fill="#e2472f"/><circle cx="45" cy="70" r="7" fill="#e2472f"/><circle cx="65" cy="70" r="7" fill="#e2472f"/>`, 110),
  tris: svg(`<ellipse cx="55" cy="99" rx="42" ry="8" fill="#000" opacity=".22"/><rect x="13" y="13" width="84" height="84" rx="14" fill="#d8c69a"/><rect x="13" y="10" width="84" height="82" rx="14" fill="#fff6e0"/><path d="M41 20v62M69 20v62M23 37h64M23 65h64" stroke="#c9af76" stroke-width="4" stroke-linecap="round"/><path d="M21 19l11 11M32 19 21 30M49 45l12 12M61 45 49 57M77 71l11 11M88 71 77 82" stroke="#e2472f" stroke-width="6" stroke-linecap="round"/><circle cx="82" cy="24" r="6.5" fill="none" stroke="#2f73dd" stroke-width="5.5"/><circle cx="27" cy="77" r="6.5" fill="none" stroke="#2f73dd" stroke-width="5.5"/>`, 110),
  scopa: fan(9, 6),
  briscola: fan(20, 10),
  genio: svg(`<ellipse cx="55" cy="94" rx="38" ry="9" fill="#000" opacity=".22"/><path d="M55 10a28 28 0 0 0-16 51c3 2 4 6 4 10h24c0-4 1-8 4-10a28 28 0 0 0-16-51Z" fill="${Y}"/><path d="M41 28c3-6 8-9 14-9" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M47 68V50l-7-8M63 68V50l7-8M47 50h16" stroke="#b36b00" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="43" y="71" width="24" height="7" rx="3" fill="${P}"/><rect x="45" y="80" width="20" height="7" rx="3" fill="#d8c69a"/><path d="M48 89h14l-4 6h-6Z" fill="${D}"/>`, 110),
  cultura: svg(`<ellipse cx="55" cy="90" rx="46" ry="11" fill="#000" opacity=".22"/><path d="M12 74c0-9 19-16 43-16s43 7 43 16v8c0 9-19 16-43 16s-43-7-43-16Z" fill="#26344d"/><ellipse cx="55" cy="74" rx="43" ry="16" fill="#3a4b6d"/><path d="M23 70c0-26 14-38 32-38s32 12 32 38c0 6-14 11-32 11s-32-5-32-11Z" fill="${R}"/><path d="M34 58c1-11 8-17 17-18" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".75"/><path d="M55 8v13M27 16l7 11M83 16l-7 11" stroke="${P}" stroke-width="6" stroke-linecap="round"/>`, 110),
  perudo: svg(`${dieArt(78, 42, 14, 24, five)}${dieArt(36, 74, -16, 21, three, Y)}`, 110),
  quaqua: svg(`<g transform="rotate(8 55 55)"><rect x="24" y="12" width="62" height="84" rx="10" fill="#000" opacity=".2" transform="translate(0 4)"/><rect x="24" y="12" width="62" height="84" rx="10" fill="${P}"/><g transform="translate(31 24) scale(2)" fill="${R}"><path d="M6.5 3A3.5 3.5 0 0 0 3.2 5.5L1 7l3 .8c.3 1.4.8 2.7.8 4.2C4.8 17 8 20 13 20c5.5 0 9-3.5 10-9-2.5 2-5 2-7.5 1-3-1.2-5.3-1-5.3-3.5V6.5A3.5 3.5 0 0 0 6.5 3Z"/></g><text x="55" y="87" font-size="17" font-family="Lilita One" text-anchor="middle" fill="${D}">?!</text></g>`, 110),
  impostore: svg(`<path d="M22 46h66l-7-6H29Z" fill="${D}"/><path d="M33 40c0-22 7-28 22-28s22 6 22 28Z" fill="#26344d"/><path d="M33 34h44v7H33Z" fill="${R}"/><circle cx="55" cy="62" r="24" fill="${P}"/><path d="M29 54c9-3 18-1 26 3 8-4 17-6 26-3 0 14-7 20-14 20-6 0-8-4-12-4s-6 4-12 4c-7 0-14-6-14-20Z" fill="${D}"/><path d="M38 61c3 6 8 7 12 5-1-5-6-7-12-5Zm34 0c-6-2-11 0-12 5 4 2 9 1 12-5Z" fill="${Y}"/>`, 110),
  chisono: svg(`<circle cx="55" cy="66" r="34" fill="${P}"/><circle cx="43" cy="72" r="4.5" fill="${D}"/><circle cx="67" cy="72" r="4.5" fill="${D}"/><path d="M44 85c7 6 15 6 22 0" stroke="${D}" stroke-width="4" fill="none" stroke-linecap="round"/><g transform="rotate(-6 55 38)"><rect x="28" y="18" width="54" height="36" rx="5" fill="${Y}"/><text x="55" y="47" font-size="32" font-family="Lilita One" text-anchor="middle" fill="${D}">?</text></g>`, 110),
  roulette: svg(`<circle cx="55" cy="59" r="42" fill="#000" opacity=".2"/><circle cx="55" cy="55" r="42" fill="${P}"/>${[R, Y, B, '#fff6e0', R, Y, B, '#fff6e0'].map((c, i) => { const a = (k) => `${(55 + 37 * Math.sin(k * Math.PI / 4)).toFixed(1)} ${(55 - 37 * Math.cos(k * Math.PI / 4)).toFixed(1)}`; return `<path d="M55 55L${a(i)}A37 37 0 0 1 ${a(i + 1)}Z" fill="${c}"/>` }).join('')}<circle cx="55" cy="55" r="9" fill="${D}"/><path d="M46 5h18l-9 18Z" fill="${D}"/>`, 110),
}
