import { KINDS, MIMES } from '../data/mimo.js'
import { ICON } from '../art.js'
import { teamGame } from './squadre.js'

const FACES = {
  classico: ['Classico', 'Nessuna novità: indovina la squadra di chi mima.'],
  uno: ['Uno solo', 'Chi mima sceglie un solo compagno: può indovinare soltanto lui.'],
  doppio: ['Tempo doppio', 'Il turno dura il doppio. Per giustizia vale anche per gli avversari nel turno dopo.'],
  mano: ['Una mano sola', 'Chi mima tiene una mano dietro la schiena per tutto il turno.', 'Una mano dietro la schiena'],
  dentro: ['Dentro tutti', 'Indovinano tutte e due le squadre: il punto va a chi dice prima la risposta.', 'Indovinano tutti'],
}
export default teamGame({
  info: { id: 'mimo', name: 'Mimo', tag: 'Tutto a gesti, senza una parola', color: 'teal' },
  faces: FACES, die: ['classico', 'uno', 'doppio', 'mano', 'dentro', 'classico'],
  options: [{ key: 'kinds', label: 'Che cosa si mima', def: [], multi: true, choices: Object.entries(KINDS) }],
  pool: (o) => MIMES.map((_, i) => i).filter((i) => !o.kinds.length || o.kinds.includes(MIMES[i][1])),
  title: (q) => MIMES[q][0], lines: () => [], kind: (q) => [`m-${MIMES[q][1]}`, KINDS[MIMES[q][1]]],
  verb: 'Mima', check: 'Controlla che non parli e non indichi oggetti.',
  rules: (o) => {
    const cost = o.penalty === 'altri' ? 'un punto agli avversari' : 'un punto in meno'
    return `<p>Due squadre. Uno mima quello che c'è scritto sulla carta, <b>senza dire una parola</b>, e i compagni devono indovinarlo prima che scada il tempo. Basta un telefono.</p>
    <h4>Le squadre</h4><ul><li>Servono almeno quattro giocatori, due per squadra. L'app li divide, voi li spostate toccando il nome.</li><li>A ogni turno cambia chi mima: l'app chiama chi l'ha fatto meno volte.</li></ul>
    <h4>Il turno</h4><ul>${o.die ? '<li>Chi mima lancia il dado, prima che parta il tempo.</li>' : ''}<li>Il telefono lo tiene <b>un avversario</b>: mostra la carta solo a chi mima e tocca i pulsanti, così chi mima ha le mani libere.</li><li>Quando si tocca <b>Via</b> parte il tempo: <b>${o.time} secondi</b>. Si passa da una carta all'altra finché non scade.</li><li>I compagni possono provare quante volte vogliono: sbagliare non costa nulla.</li><li>Sotto la carta c'è il tipo, per esempio «Animali» o «Film e personaggi». Se siete d'accordo, l'avversario lo legge ad alta voce.</li></ul>
    <h4>I pulsanti</h4><ul><li><b>Indovinata</b>: un punto alla squadra.</li><li><b>Scarta</b>: si cambia carta. Chi mima lo chiede facendo il gesto di buttare via. ${o.free ? `I primi ${o.free === 1 ? 'scarto è gratis' : `${o.free} scarti del turno sono gratis`}, dal ${o.free + 1}° ognuno costa ${cost}.` : `Ogni scarto costa ${cost}.`}</li><li><b>Errore</b>: chi mima ha fatto una cosa proibita. Si cambia carta e costa ${cost}.</li></ul>
    <h4>Cosa non si può fare</h4><ul><li>Parlare, sussurrare o muovere le labbra per far leggere la parola.</li><li>Fare versi, fischi o rumori, anche con gli oggetti.</li><li>Indicare o usare cose che ci sono nella stanza.</li><li>Scrivere le lettere nell'aria o formarle con le dita.</li></ul>
    <h4>Cosa si può fare</h4><ul><li>Annuire e scuotere la testa.</li><li>Fare segno di avvicinarsi («ci siete quasi») o di allargare («è più generico»).</li><li>Mostrare con le dita quante parole sono e quale si sta mimando.</li><li>Tirarsi l'orecchio per dire «somiglia a».</li></ul>
    <h4>Quando è indovinata</h4><ul><li>Conta l'idea, non la frase esatta: per «Lavarsi i denti» va bene anche «ti lavi i denti».</li><li>Per film e personaggi serve il nome giusto.</li><li>Nel dubbio decide chi tiene il telefono.</li></ul>
    ${o.die ? `<h4>Il dado</h4><ul class="facce">${Object.entries(FACES).map(([k, [name, text]]) => `<li><i>${ICON[k]}</i><span><b>${name}</b>: ${text}</span></li>`).join('')}</ul><p>Dopo un «Tempo doppio» gli avversari non lanciano: hanno già il loro tempo doppio.</p>` : ''}
    <h4>Fine del turno</h4><ul><li>L'app mostra tutte le carte giocate. Se un pulsante è stato toccato per sbaglio, si corregge lì e i punti si ricalcolano.</li><li>La carta rimasta a metà non conta.</li></ul>
    <h4>Fine della partita</h4><ul><li>Si gioca <b>finché volete</b>. Per essere giusti, fermatevi quando tutti hanno mimato lo stesso numero di volte: l'app avvisa se una squadra ha giocato un turno in meno.</li><li>Vince chi ha più punti. In parità, ancora un turno per squadra.</li></ul>
    <h4>Casi particolari</h4><ul><li><b>Chi mima non conosce il film</b>: si scarta.</li><li><b>Non siete d'accordo su un errore</b>: mettete in pausa, il tempo si ferma e la carta si copre.</li><li><b>Dentro tutti</b>: chi tiene il telefono vede la carta, quindi non indovina.</li><li><b>Qualcuno non può fare certi movimenti</b>: gli scarti non si contano, si correggono nel riepilogo con «–».</li><li><b>Qualcuno esce</b>: se una squadra resta con meno di due giocatori si rifanno le squadre e i punti restano.</li></ul>`
  },
})
