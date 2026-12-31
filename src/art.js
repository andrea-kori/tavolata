// Illustrazioni vettoriali: piccole, nitide e senza immagini da scaricare.
const svg = (body, box = 24) => `<svg viewBox="0 0 ${box} ${box}" aria-hidden="true">${body}</svg>`
const line = (d) => svg(`<path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`)
const fill = (d) => svg(`<path d="${d}" fill="currentColor" fill-rule="evenodd"/>`)

export const ICON = {
  corpo: fill('M12 21S3 15.2 3 8.800A4.8 4.8 0 0 1 12 6.500a4.8 4.8 0 0 1 9 2.300C21 15.2 12 21 12 21Z'),
  spettacolo: fill('M9 3v11.200A3.8 3.8 0 1 0 11 17.500V8h7v4.200A3.8 3.8 0 1 0 20 15.500V3Z'),
  mondo: line('M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18M12 3c3 3 3.5 6 3.5 9s-.5 6-3.5 9c-3-3-3.5-6-3.5-9S9 6 12 3Z'),
  scienza: line('M9 3h6M10 3v6L4.5 18.500A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.500L14 9V3M7.5 15h9'),
  sport: line('M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H3.500c0 3 1.5 5 4 5M17 6h3.500c0 3-1.5 5-4 5M12 14v4M8 21h8M9.5 18h5'),
  storia: line('M3 9l9-6 9 6H3ZM5 20h14M3.5 21.500h17M6.5 9v11M12 9v11M17.5 9v11'),
  curiosita: line('M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.900c.7.5 1 1.3 1 2.100h5c0-.8.3-1.6 1-2.100A6 6 0 0 0 12 3Z'),
  rules: line('M4 5.500C6.5 4 9.5 4 12 6c2.5-2 5.5-2 8-.5V19c-2.5-1.5-5.5-1.5-8 .5-2.5-2-5.5-2-8-.5V5.500ZM12 6v13.5'),
  swap: line('M4 8h14l-3.5-3.500M20 16H6l3.5 3.5'),
  people: line('M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20c0-3.5 3-5.5 6.5-5.500s6.5 2 6.5 5.500M16 4.500a3.5 3.5 0 0 1 0 6.300M18 14.800c2.2.8 3.5 2.6 3.5 5.2'),
  back: line('M15 5l-7 7 7 7'),
  goose: fill('M6.5 3A3.5 3.5 0 0 0 3.2 5.500L1 7l3 .8c.3 1.4.8 2.7.8 4.200C4.8 17 8 20 13 20c5.5 0 9-3.5 10-9-2.5 2-5 2-7.5 1-3-1.2-5.3-1-5.3-3.500V6.500A3.5 3.5 0 0 0 6.5 3Z'),
  cup: fill('M6 2h12v2h4v3a5 5 0 0 1-4.7 5A6 6 0 0 1 13 15.900V19h4v3H7v-3h4v-3.100A6 6 0 0 1 6.7 12 5 5 0 0 1 2 7V4h4V2Zm0 4H4v1a3 3 0 0 0 2 2.800V6Zm12 0v3.800A3 3 0 0 0 20 7V6h-2Z'),
  mask: fill('M2 7c3-1.5 6.5-1 10 1 3.5-2 7-2.5 10-1 .5 6-2 10.5-6 10.5-2 0-3-1.5-4-1.500s-2 1.5-4 1.500C4 17.5 1.5 13 2 7Zm4.5 3.500C7.5 13 9 13.5 10.5 13c-.5-2-2-3-4-2.500Zm11 0c-2-.5-3.5.5-4 2.5 1.5.5 3 0 4-2.500Z'),
  wolf: fill('M3 2l5 4h8l5-4-.5 9L17 17l-5 5-5-5-3.5-6L3 2Zm5 8 1 2.5 2-.5L8 10Zm8 0-3 2 2 .5 1-2.500Zm-4 7 1.5-1.500h-3L12 17Z'),
}

const D = '#1d1a16', P = '#fff6e0', R = '#e2472f', Y = '#ffc53d', B = '#3f7bd1'
/** Bussolotto di cuoio per i dadi. */
export const CUP = `<svg viewBox="0 0 200 180" aria-hidden="true"><ellipse cx="100" cy="162" rx="84" ry="14" fill="#000" opacity=".28"/>
  <path d="M52 22h96l22 128c2 12-142 12-140 0Z" fill="#8a4a24"/><path d="M52 22h34L74 157c-26-1-45-4-44-9Z" fill="#a65e31"/><path d="M130 22h18l22 128c1 4-14 7-32 8Z" fill="#6b3517"/>
  <ellipse cx="100" cy="22" rx="48" ry="11" fill="#b96d3b"/><path d="M45 60h110l3 16H42Z" fill="${Y}"/><path d="M45 60h36l-2 16H42Z" fill="#ffdc85"/>
  <path d="M100 92l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2Z" fill="${Y}"/><path d="M35 142c30 9 100 9 130 0" fill="none" stroke="#d99a6c" stroke-width="2.5" stroke-dasharray="6 5"/></svg>`
const dieArt = (x, y, r, s, dots, c = P) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="${-s}" y="${-s + 4}" width="${2 * s}" height="${2 * s}" rx="${s * 0.35}" fill="#000" opacity=".25"/><rect x="${-s}" y="${-s}" width="${2 * s}" height="${2 * s}" rx="${s * 0.35}" fill="${c}"/>${dots.map(([a, b]) => `<circle cx="${a * s}" cy="${b * s}" r="${s * 0.18}" fill="${D}"/>`).join('')}</g>`
const five = [[-.5, -.5], [.5, -.5], [0, 0], [-.5, .5], [.5, .5]]
const three = [[-.5, -.5], [0, 0], [.5, .5]]
export const COVER = {
  perudo: svg(`${dieArt(78, 42, 14, 24, five)}${dieArt(36, 74, -16, 21, three, Y)}`, 110),
  quaqua: svg(`<g transform="rotate(8 55 55)"><rect x="24" y="12" width="62" height="84" rx="10" fill="#000" opacity=".2" transform="translate(0 4)"/><rect x="24" y="12" width="62" height="84" rx="10" fill="${P}"/><g transform="translate(31 24) scale(2)" fill="${R}"><path d="M6.5 3A3.5 3.5 0 0 0 3.2 5.500L1 7l3 .8c.3 1.4.8 2.7.8 4.200C4.8 17 8 20 13 20c5.5 0 9-3.5 10-9-2.5 2-5 2-7.5 1-3-1.2-5.3-1-5.3-3.500V6.500A3.5 3.5 0 0 0 6.5 3Z"/></g><text x="55" y="87" font-size="17" font-family="Lilita One" text-anchor="middle" fill="${D}">?!</text></g>`, 110),
  impostore: svg(`<path d="M22 46h66l-7-6H29Z" fill="${D}"/><path d="M33 40c0-22 7-28 22-28s22 6 22 28Z" fill="#26344d"/><path d="M33 34h44v7H33Z" fill="${R}"/><circle cx="55" cy="62" r="24" fill="${P}"/><path d="M29 54c9-3 18-1 26 3 8-4 17-6 26-3 0 14-7 20-14 20-6 0-8-4-12-4s-6 4-12 4c-7 0-14-6-14-20Z" fill="${D}"/><path d="M38 61c3 6 8 7 12 5-1-5-6-7-12-5Zm34 0c-6-2-11 0-12 5 4 2 9 1 12-5Z" fill="${Y}"/>`, 110),
  chisono: svg(`<circle cx="55" cy="66" r="34" fill="${P}"/><circle cx="43" cy="72" r="4.5" fill="${D}"/><circle cx="67" cy="72" r="4.5" fill="${D}"/><path d="M44 85c7 6 15 6 22 0" stroke="${D}" stroke-width="4" fill="none" stroke-linecap="round"/><g transform="rotate(-6 55 38)"><rect x="28" y="18" width="54" height="36" rx="5" fill="${Y}"/><text x="55" y="47" font-size="32" font-family="Lilita One" text-anchor="middle" fill="${D}">?</text></g>`, 110),
  lupus: svg(`<circle cx="66" cy="44" r="34" fill="#ffe9a8"/><circle cx="78" cy="34" r="5" fill="#f0cf74"/><circle cx="60" cy="24" r="3.5" fill="#f0cf74"/><path d="M16 102c2-26 9-38 22-46l-2-20 14 13c8-1 14-7 20-16 2 8 0 16-4 22l10 5-14 9c4 12 6 22 6 33Z" fill="#241640"/><path d="M52 54l7-2-4 6Z" fill="${R}"/>`, 110),
  roulette: svg(`<circle cx="55" cy="59" r="42" fill="#000" opacity=".2"/><circle cx="55" cy="55" r="42" fill="${P}"/>${[R, Y, B, '#fff6e0', R, Y, B, '#fff6e0'].map((c, i) => { const a = (k) => `${(55 + 37 * Math.sin(k * Math.PI / 4)).toFixed(1)} ${(55 - 37 * Math.cos(k * Math.PI / 4)).toFixed(1)}`; return `<path d="M55 55L${a(i)}A37 37 0 0 1 ${a(i + 1)}Z" fill="${c}"/>` }).join('')}<circle cx="55" cy="55" r="9" fill="${D}"/><path d="M46 5h18l-9 18Z" fill="${D}"/>`, 110),
}
