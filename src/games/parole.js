import { WORDS } from '../data/parole.js'
import { ICON } from '../art.js'
import { teamGame } from './squadre.js'

export const FACES = {
  classico: ['Classico', 'Nessuna novità: indovina la squadra di chi spiega.'],
  uno: ['Uno solo', 'Chi spiega sceglie un solo compagno: può indovinare soltanto lui.'],
  doppio: ['Tempo doppio', 'Il turno dura il doppio. Per giustizia vale anche per gli avversari nel turno dopo.'],
  statua: ['Statua', 'Chi spiega resta immobile. Il telefono lo tiene un avversario, che glielo mostra e tocca i pulsanti.', 'Chi spiega sta immobile'],
  dentro: ['Dentro tutti', 'Indovinano tutte e due le squadre: il punto va a chi dice prima la parola.', 'Indovinano tutti'],
}
export default teamGame({
  info: { id: 'parole', name: 'Parole vietate', tag: 'Falla indovinare senza dirle', color: 'cherry' },
  // Cinque effetti, con «Classico» su due facce.
  faces: FACES, die: ['classico', 'uno', 'doppio', 'statua', 'dentro', 'classico'],
  pool: () => WORDS.map((_, i) => i), title: (q) => WORDS[q][0], lines: (q) => WORDS[q].slice(1),
  verb: 'Spiega', check: 'Controlla che non dica le parole vietate.',
  rules: (o) => {
    const cost = o.penalty === 'altri' ? 'un punto agli avversari' : 'un punto in meno'
    return `<p>Due squadre. Uno spiega la parola in alto sulla carta, i compagni devono dirla. Le <b>cinque parole sotto sono vietate</b>. Basta un telefono, che passa di mano.</p>
    <h4>Le squadre</h4><ul><li>Servono almeno quattro giocatori, due per squadra. L'app li divide, voi li spostate toccando il nome.</li><li>Sedetevi alternati, così ci si controlla a vicenda.</li><li>A ogni turno cambia chi spiega: l'app chiama chi l'ha fatto meno volte.</li></ul>
    <h4>Il turno</h4><ul>${o.die ? '<li>Chi spiega lancia il dado, prima che parta il tempo.</li>' : ''}<li>Chi spiega prende il telefono e tocca <b>Via</b>. Un avversario si mette alle sue spalle e controlla.</li><li>Parte il tempo: <b>${o.time} secondi</b>. Si passa da una carta all'altra finché non scade.</li><li>I compagni possono provare quante volte vogliono: sbagliare parola non costa nulla.</li></ul>
    <h4>I pulsanti</h4><ul><li><b>Indovinata</b>: un punto alla squadra.</li><li><b>Scarta</b>: si cambia carta. ${o.free ? `I primi ${o.free === 1 ? 'scarto è gratis' : `${o.free} scarti del turno sono gratis`}, dal ${o.free + 1}° ognuno costa ${cost}.` : `Ogni scarto costa ${cost}.`}</li><li><b>Errore</b>: è stata detta una cosa proibita. Si cambia carta e costa ${cost}.</li></ul>
    <h4>Cosa non si può fare</h4><ul><li>Dire la parola da indovinare, una delle cinque vietate o <b>una loro parte</b>: con «portafoglio» non si dice «foglio».</li><li>Usare plurali, diminutivi, verbi della stessa famiglia, abbreviazioni o traduzioni.</li><li>Fare gesti, versi o rumori.</li><li>Dire «fa rima con», «suona come» o «inizia con la lettera».</li><li>Cantare invece si può, purché senza parole vietate.</li></ul>
    ${o.die ? `<h4>Il dado</h4><ul class="facce">${Object.entries(FACES).map(([k, [name, text]]) => `<li><i>${ICON[k]}</i><span><b>${name}</b>: ${text}</span></li>`).join('')}</ul><p>Dopo un «Tempo doppio» gli avversari non lanciano: hanno già il loro tempo doppio.</p>` : ''}
    <h4>Fine del turno</h4><ul><li>L'app mostra tutte le carte giocate. Se un pulsante è stato toccato per sbaglio, si corregge lì e i punti si ricalcolano.</li><li>La carta rimasta a metà non conta. Se la parola è stata detta proprio allo scadere, decidete voi e segnatela.</li></ul>
    <h4>Fine della partita</h4><ul><li>Si gioca <b>finché volete</b>. Per essere giusti, fermatevi quando tutti hanno spiegato lo stesso numero di volte: l'app avvisa se una squadra ha giocato un turno in meno.</li><li>Vince chi ha più punti. In parità, ancora un turno per squadra.</li></ul>
    <h4>Come nella scatola</h4><p>Nelle istruzioni originali nessuno scarto è gratis e ogni errore o scarto dà un punto agli avversari. Per giocare così scegli «Nessuno» e «+1 agli avversari».</p>
    <h4>Casi particolari</h4><ul><li><b>Non siete d'accordo su un errore</b>: mettete in pausa, il tempo si ferma e la carta si copre.</li><li><b>Dentro tutti</b>: anche l'avversario che controlla può vedere la carta, quindi lui non indovina.</li><li><b>Qualcuno esce</b>: se una squadra resta con meno di due giocatori si rifanno le squadre e i punti restano.</li><li><b>Più telefoni collegati</b>: la carta compare su quello che tocca «Via» e agli avversari, mai ai compagni.</li></ul>`
  },
})
