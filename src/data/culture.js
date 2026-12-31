// Cultura generale. Ogni riga: domanda|giusta|sbagliata|sbagliata|sbagliata
export const SUBJECTS = { intrattenimento: 'Intrattenimento', scienza: 'Scienza', animali: 'Mondo animale', matematica: 'Matematica', sport: 'Sport', calcio: 'Calcio', storia: 'Storia', geografia: 'Geografia', natura: 'Natura', informatica: 'Informatica' }
const all = []
const rows = (topic, text) => text.trim().split('\n').forEach((r) => {
  const [q, ok, ...wrong] = r.split('|').map((x) => x.trim())
  all.push([q, ok, wrong, '', topic])
})
/** Domande dello stesso tipo: le risposte sbagliate sono quelle giuste delle altre righe. */
const table = (topic, ask, text) => {
  const list = text.trim().split(/;|\n/).map((r) => r.split('=').map((x) => x.trim())).filter((r) => r[1])
  const values = [...new Set(list.map((r) => r[1]))]
  list.forEach(([k, ok], i) => {
    const rest = values.filter((v) => !v.includes(ok) && !ok.includes(v)) // mai «Germania» accanto a «Germania Ovest»
    const step = Math.max(1, Math.floor(rest.length / 3))
    all.push([ask.replace('*', k), ok, [0, 1, 2].map((j) => rest[(i * 5 + j * step) % rest.length]), '', topic])
  })
}

/* ---------- Geografia ---------- */
table('geografia', 'Qual è la capitale di questo Paese: *?', `Australia=Canberra;Canada=Ottawa;Turchia=Ankara;Brasile=Brasilia;Svizzera=Berna;Marocco=Rabat;Nuova Zelanda=Wellington;Portogallo=Lisbona;Ungheria=Budapest;Finlandia=Helsinki;Norvegia=Oslo;Danimarca=Copenaghen;Polonia=Varsavia;Romania=Bucarest;Bulgaria=Sofia;Croazia=Zagabria;Slovenia=Lubiana;Slovacchia=Bratislava;Perù=Lima;Cile=Santiago;Colombia=Bogotà;Kenya=Nairobi;Vietnam=Hanoi;Pakistan=Islamabad;Thailandia=Bangkok;Islanda=Reykjavik;Cuba=L’Avana;Nigeria=Abuja`)
table('geografia', 'In quale Paese si trova: *?', `Machu Picchu=Perù;Petra=Giordania;la città di Marrakech=Marocco;Angkor Wat=Cambogia;il Taj Mahal=India;il castello di Neuschwanstein=Germania;l’isola di Santorini=Grecia;la città di Bruges=Belgio;il Partenone=Grecia;la Sagrada Família=Spagna;Stonehenge=Regno Unito;Chichén Itzá=Messico;la città di Dubrovnik=Croazia;la città di Cracovia=Polonia;il monte Fuji=Giappone;il Cristo Redentore=Brasile;l’isola di Bali=Indonesia;la città di Salisburgo=Austria`)
table('geografia', 'In quale regione italiana si trova *?', `Matera=Basilicata;Siena=Toscana;Agrigento=Sicilia;Lecce=Puglia;Assisi=Umbria;Urbino=Marche;Bergamo=Lombardia;Vicenza=Veneto;Cuneo=Piemonte;Ravenna=Emilia-Romagna;Udine=Friuli-Venezia Giulia;La Spezia=Liguria;Caserta=Campania;Cosenza=Calabria;Pescara=Abruzzo;Isernia=Molise;Olbia=Sardegna;Viterbo=Lazio`)
rows('geografia', `
Qual è il fiume più lungo d’Italia?|Po|Tevere|Adige|Arno
Qual è il lago più grande d’Italia?|Lago di Garda|Lago Maggiore|Lago di Como|Lago Trasimeno
Qual è la regione italiana più estesa?|Sicilia|Piemonte|Sardegna|Lombardia
Qual è la regione italiana meno estesa?|Valle d’Aosta|Molise|Liguria|Umbria
Qual è il continente più esteso?|Asia|Africa|America|Europa
Qual è il deserto caldo più grande del mondo?|Sahara|Gobi|Kalahari|Atacama
Qual è lo Stato più esteso del mondo?|Russia|Canada|Cina|Stati Uniti
Qual è lo Stato più piccolo del mondo?|Città del Vaticano|Monaco|San Marino|Malta
Qual è l’oceano più grande?|Pacifico|Atlantico|Indiano|Artico
Qual è la montagna più alta dell’Africa?|Kilimangiaro|Monte Kenya|Toubkal|Monte Camerun
Qual è la montagna più alta delle Americhe?|Aconcagua|Denali|Chimborazo|Monte Logan
Qual è il lago più profondo del mondo?|Bajkal|Tanganica|Superiore|Vittoria
Qual è l’isola più grande del mondo?|Groenlandia|Madagascar|Nuova Guinea|Borneo
Qual è l’isola più grande del Mediterraneo?|Sicilia|Sardegna|Cipro|Creta
Quale stretto separa la Sicilia dalla Calabria?|Messina|Otranto|Bonifacio|Gibilterra
Quale stretto separa la Spagna dal Marocco?|Gibilterra|Bosforo|Bering|Bonifacio
Quale canale collega il Mediterraneo al Mar Rosso?|Suez|Panama|Corinto|Kiel
Qual è il capoluogo della Basilicata?|Potenza|Matera|Campobasso|Catanzaro
Qual è il capoluogo dell’Abruzzo?|L’Aquila|Pescara|Chieti|Teramo
Quale fiume attraversa Londra?|Tamigi|Senna|Reno|Danubio
Quale fiume attraversa Parigi?|Senna|Loira|Rodano|Garonna
Quale fiume attraversa Firenze?|Arno|Tevere|Po|Piave
Quale fiume attraversa Vienna, Budapest e Belgrado?|Danubio|Reno|Elba|Volga
Quale fiume attraversa Verona?|Adige|Po|Brenta|Mincio
Quale di questi Paesi non confina con l’Italia?|Germania|Svizzera|Austria|Slovenia
Quale mare separa l’Italia dalla Croazia?|Adriatico|Ionio|Tirreno|Egeo
Quale città si trova su due continenti?|Istanbul|Atene|Il Cairo|Gerusalemme
Quale Stato è completamente circondato dal Sudafrica?|Lesotho|Botswana|Namibia|Zimbabwe
Quante sono le regioni italiane?|20|18|21|22
Qual è la lingua ufficiale del Brasile?|Portoghese|Spagnolo|Brasiliano|Francese
Qual è la moneta del Giappone?|Yen|Won|Yuan|Baht
Qual è la moneta della Svizzera?|Franco|Euro|Corona|Fiorino
A quale arcipelago appartengono Stromboli e Vulcano?|Eolie|Egadi|Pelagie|Tremiti
A quale arcipelago appartiene Lampedusa?|Pelagie|Eolie|Egadi|Pontine
Quanti sono gli Stati degli Stati Uniti d’America?|50|48|51|52
Qual è lo Stato più esteso degli Stati Uniti?|Alaska|Texas|California|Montana
Come si chiama il parallelo che divide la Terra in due emisferi?|Equatore|Tropico del Cancro|Meridiano di Greenwich|Circolo polare artico
In quale oceano si trovano le Maldive?|Indiano|Pacifico|Atlantico|Artico
In quale oceano si trovano le Canarie?|Atlantico|Indiano|Pacifico|Artico
Qual è il vulcano attivo più alto d’Europa tra questi?|Etna|Vesuvio|Stromboli|Hekla
`)

/* ---------- Scienza ---------- */
table('scienza', 'Qual è il simbolo chimico di questo elemento: *?', `oro=Au;argento=Ag;ferro=Fe;sodio=Na;potassio=K;rame=Cu;piombo=Pb;mercurio=Hg;stagno=Sn;elio=He;carbonio=C;azoto=N;ossigeno=O;calcio=Ca;cloro=Cl;zinco=Zn;magnesio=Mg;fosforo=P;zolfo=S;silicio=Si;tungsteno=W;neon=Ne`)
table('scienza', 'Che cosa misura questo strumento: *?', `il barometro=La pressione atmosferica;il termometro=La temperatura;l’anemometro=La velocità del vento;l’igrometro=L’umidità dell’aria;il sismografo=Le scosse di terremoto;il tachimetro=La velocità di un veicolo;il pluviometro=La quantità di pioggia;il fonometro=L’intensità del suono;l’altimetro=L’altitudine;il cronometro=Il tempo trascorso`)
table('scienza', 'Che cosa si misura con questa unità: *?', `il volt=La tensione elettrica;l’ampere=La corrente elettrica;l’ohm=La resistenza elettrica;il newton=La forza;il watt=La potenza;il joule=L’energia;l’hertz=La frequenza;il pascal=La pressione;il kelvin=La temperatura;l’anno luce=La distanza;il decibel=Il livello del suono`)
rows('scienza', `
Qual è il pianeta più vicino al Sole?|Mercurio|Venere|Marte|Terra
Qual è il pianeta più grande del Sistema solare?|Giove|Saturno|Nettuno|Urano
Quale pianeta è chiamato «pianeta rosso»?|Marte|Venere|Giove|Mercurio
Qual è il pianeta più lontano dal Sole?|Nettuno|Urano|Saturno|Giove
Quale pianeta ruota quasi sdraiato su un fianco?|Urano|Saturno|Marte|Venere
Quanti pianeti ha il Sistema solare?|8|9|7|10
Qual è la formula chimica dell’acqua?|H₂O|CO₂|O₂|NaCl
Qual è la formula del sale da cucina?|NaCl|KCl|CaCO₃|HCl
Quale gas è il più abbondante nell’aria?|Azoto|Ossigeno|Anidride carbonica|Argon
Quale gas assorbono le piante per la fotosintesi?|Anidride carbonica|Ossigeno|Azoto|Elio
Qual è l’elemento più leggero?|Idrogeno|Elio|Litio|Ossigeno
Qual è l’elemento più abbondante nell’universo?|Idrogeno|Elio|Carbonio|Ferro
A quanti gradi Celsius bolle l’acqua al livello del mare?|100|90|120|80
Chi ha formulato la teoria della relatività?|Albert Einstein|Isaac Newton|Niels Bohr|Max Planck
Chi ha formulato la legge di gravitazione universale?|Isaac Newton|Galileo Galilei|Albert Einstein|Keplero
Chi scoprì la penicillina?|Alexander Fleming|Louis Pasteur|Robert Koch|Edward Jenner
Chi scoprì il polonio e il radio?|Marie e Pierre Curie|Ernest Rutherford|Dmitrij Mendeleev|Enrico Fermi
Chi ideò la tavola periodica degli elementi nel 1869?|Dmitrij Mendeleev|Antoine Lavoisier|John Dalton|Amedeo Avogadro
Chi propose l’evoluzione per selezione naturale?|Charles Darwin|Gregor Mendel|Carlo Linneo|Louis Pasteur
Chi è considerato il padre della genetica?|Gregor Mendel|Charles Darwin|James Watson|Robert Hooke
Come si chiama la molecola che contiene le informazioni genetiche?|DNA|ATP|Emoglobina|Insulina
Quale parte della cellula contiene la maggior parte del DNA negli eucarioti?|Nucleo|Membrana|Ribosoma|Citoplasma
Quali strutture sono le «centrali energetiche» della cellula?|Mitocondri|Ribosomi|Lisosomi|Cromosomi
Quale organo produce l’insulina?|Pancreas|Fegato|Milza|Rene
Quale organo filtra il sangue e produce l’urina?|Rene|Fegato|Polmone|Stomaco
Qual è l’organo più esteso del corpo umano?|Pelle|Fegato|Intestino|Polmoni
Qual è l’osso più lungo del corpo umano?|Femore|Tibia|Omero|Radio
Quali cellule del sangue trasportano l’ossigeno?|Globuli rossi|Globuli bianchi|Piastrine|Linfociti
Quale vitamina produce la pelle grazie al sole?|Vitamina D|Vitamina C|Vitamina A|Vitamina K
La mancanza di quale vitamina provoca lo scorbuto?|Vitamina C|Vitamina D|Vitamina B12|Vitamina E
Quale metallo è liquido a temperatura ambiente?|Mercurio|Piombo|Stagno|Alluminio
Qual è il minerale più duro della scala di Mohs?|Diamante|Quarzo|Topazio|Corindone
Di quale elemento è fatto il diamante?|Carbonio|Silicio|Alluminio|Ferro
Quale particella ha carica negativa?|Elettrone|Protone|Neutrone|Fotone
Quale particella del nucleo non ha carica?|Neutrone|Protone|Elettrone|Positrone
Quale pH ha una soluzione neutra a 25 °C?|7|0|14|5
Come si chiama il passaggio diretto da solido a gas?|Sublimazione|Evaporazione|Fusione|Condensazione
Come si chiama il passaggio da gas a liquido?|Condensazione|Fusione|Solidificazione|Sublimazione
Quale scienza studia i terremoti?|Sismologia|Meteorologia|Speleologia|Oceanografia
Quale scienza studia i fossili?|Paleontologia|Archeologia|Etologia|Botanica
Quale scienza studia i funghi?|Micologia|Entomologia|Ornitologia|Virologia
Chi fu il primo uomo nello spazio?|Jurij Gagarin|Neil Armstrong|Buzz Aldrin|Alan Shepard
Chi fu il primo uomo a camminare sulla Luna?|Neil Armstrong|Buzz Aldrin|Jurij Gagarin|Michael Collins
Come si chiama la nostra galassia?|Via Lattea|Andromeda|Triangolo|Orione
Quale forza causa le maree insieme al moto della Terra?|La gravità di Luna e Sole|Il vento|Il magnetismo|Il calore del mare
Chi inventò la pila elettrica?|Alessandro Volta|Luigi Galvani|Guglielmo Marconi|Thomas Edison
Chi ricevette il Nobel per la fisica nel 1909 per il telegrafo senza fili?|Guglielmo Marconi|Alessandro Volta|Nikola Tesla|Antonio Meucci
Chi guidò la prima reazione nucleare a catena controllata, nel 1942?|Enrico Fermi|Robert Oppenheimer|Ettore Majorana|Otto Hahn
In che anno l’uomo mise piede sulla Luna per la prima volta?|1969|1961|1972|1959
Quale strato dell’atmosfera è il più vicino al suolo?|Troposfera|Stratosfera|Mesosfera|Termosfera
Quale gas dell’alta atmosfera ci protegge dai raggi ultravioletti?|Ozono|Metano|Neon|Azoto
Che cosa viaggia più veloce nel vuoto?|La luce|Il suono|Un razzo|Il vento solare
Quale colore dell’arcobaleno sta all’esterno nell’arco principale?|Rosso|Viola|Verde|Blu
Quale strumento serve a osservare oggetti piccolissimi?|Microscopio|Telescopio|Periscopio|Stetoscopio
Come si chiama la stella più vicina alla Terra?|Sole|Proxima Centauri|Sirio|Stella Polare
Quale scienziata scattò la «Foto 51», decisiva per capire la struttura del DNA?|Rosalind Franklin|Marie Curie|Rita Levi-Montalcini|Lise Meitner
Per la scoperta di che cosa vinse il Nobel Rita Levi-Montalcini?|Il fattore di crescita nervoso|La penicillina|Il DNA|L’insulina
`)

/* ---------- Mondo animale ---------- */
table('animali', 'A quale gruppo di animali appartiene *?', `la balena=Mammiferi;il delfino=Mammiferi;il pipistrello=Mammiferi;l’ornitorinco=Mammiferi;il pinguino=Uccelli;lo struzzo=Uccelli;il kiwi=Uccelli;la tartaruga=Rettili;il coccodrillo=Rettili;il camaleonte=Rettili;la rana=Anfibi;la salamandra=Anfibi;il tritone=Anfibi;lo squalo=Pesci;il cavalluccio marino=Pesci;l’anguilla=Pesci;la formica=Insetti;la farfalla=Insetti;la zanzara=Insetti;il ragno=Aracnidi;lo scorpione=Aracnidi;la zecca=Aracnidi;il granchio=Crostacei;il gambero=Crostacei;il polpo=Molluschi;la chiocciola=Molluschi;la seppia=Molluschi`)
table('animali', 'Come si chiama il verso di questo animale: *?', `il cavallo=Nitrito;l’asino=Raglio;la mucca=Muggito;la pecora=Belato;il maiale=Grugnito;il leone=Ruggito;il lupo=Ululato;l’elefante=Barrito;la rana=Gracidio;la cicala=Frinito;l’usignolo=Gorgheggio;il gatto=Miagolio;il piccione=Tubare;il serpente=Sibilo`)
table('animali', 'Come si chiama il piccolo di questo animale: *?', `il cavallo=Puledro;la mucca=Vitello;la pecora=Agnello;la capra=Capretto;il cervo=Cerbiatto;la gallina=Pulcino;il cinghiale=Cinghialetto;la lepre=Leprotto;l’aquila=Aquilotto;la rana=Girino`)
rows('animali', `
Qual è l’animale terrestre più veloce?|Ghepardo|Leone|Antilope|Levriero
Qual è l’animale più grande del pianeta?|Balenottera azzurra|Elefante africano|Squalo balena|Capodoglio
Qual è l’animale terrestre più alto?|Giraffa|Elefante|Struzzo|Cammello
Qual è l’animale terrestre più pesante?|Elefante africano|Rinoceronte bianco|Ippopotamo|Bisonte
Qual è l’uccello più grande del mondo?|Struzzo|Aquila reale|Condor|Emù
Quale uccello raggiunge la velocità più alta in picchiata?|Falco pellegrino|Aquila reale|Rondone|Gabbiano
Qual è l’uccello più piccolo del mondo?|Colibrì di Elena|Scricciolo|Cinciallegra|Pettirosso
Qual è il pesce più grande del mondo?|Squalo balena|Squalo bianco|Manta|Tonno rosso
Qual è il primate più grande?|Gorilla|Orango|Scimpanzé|Babbuino
Quale mammifero sa volare davvero, battendo le ali?|Pipistrello|Scoiattolo volante|Lemure|Petauro
Quale mammifero depone le uova?|Ornitorinco|Canguro|Koala|Opossum
Quante zampe ha un ragno?|8|6|10|12
Quante zampe ha un insetto?|6|8|4|10
Quanti cuori ha un polpo?|3|1|2|8
Che cosa mangia soprattutto il panda gigante?|Bambù|Eucalipto|Pesce|Formiche
Che cosa mangia soprattutto il koala?|Foglie di eucalipto|Bambù|Insetti|Frutta
In quale Paese vivono i canguri allo stato selvatico?|Australia|Sudafrica|Brasile|India
In quale zona del mondo vivono gli orsi polari?|Artico|Antartide|Alpi|Patagonia
In quale isola vivono i lemuri allo stato selvatico?|Madagascar|Borneo|Sri Lanka|Nuova Guinea
Dove vivono allo stato selvatico i draghi di Komodo?|Indonesia|Messico|Egitto|Cina
Quale insetto si alleva per il miele?|Ape|Vespa|Calabrone|Bombice
Da quale animale si ricava di solito la seta dei tessuti?|Baco da seta|Ragno|Pecora|Lombrico
Come si chiama il maschio dell’ape?|Fuco|Operaia|Regina|Drago
Come si chiama la femmina del cavallo?|Giumenta|Mula|Scrofa|Pecora
Come si chiama la femmina del maiale?|Scrofa|Giumenta|Capra|Lupa
Come si chiama il maschio della capra?|Becco|Montone|Toro|Verro
Come si chiama il maschio della pecora?|Montone|Becco|Verro|Stallone
Come si chiama l’incrocio tra un asino e una cavalla?|Mulo|Zebra|Pony|Bardotto
Come si chiama un gruppo di lupi?|Branco|Gregge|Sciame|Stormo
Come si chiama un gruppo di api in volo?|Sciame|Branco|Mandria|Stormo
Come si chiama un gruppo di uccelli in volo?|Stormo|Sciame|Gregge|Muta
Come si chiama un gruppo di pecore?|Gregge|Mandria|Muta|Banco
Come si chiama un gruppo di pesci che nuotano insieme?|Banco|Stormo|Gregge|Mandria
Come si chiama la casa delle api costruita dall’uomo?|Arnia|Tana|Cuccia|Voliera
Quale animale cambia colore grazie a cellule speciali della pelle?|Camaleonte|Iguana|Coccodrillo|Tartaruga
Quale animale dorme appeso a testa in giù?|Pipistrello|Koala|Gufo|Ghiro
Quale animale porta i piccoli nel marsupio?|Canguro|Castoro|Foca|Scimpanzé
Nei cavallucci marini, chi porta avanti la gravidanza?|Il maschio|La femmina|Tutti e due|Nessuno, le uova restano in mare
Quale animale costruisce dighe con rami e fango?|Castoro|Lontra|Talpa|Marmotta
Di che colore è la pelle dell’orso polare sotto il pelo?|Nera|Bianca|Rosa|Grigia
Come si chiama il sonno invernale di molti animali?|Letargo|Migrazione|Muta|Metamorfosi
Come si chiama la trasformazione del bruco in farfalla?|Metamorfosi|Mutazione|Letargo|Fotosintesi
Quale di questi animali è un felino?|Lince|Volpe|Iena|Lupo
Quale di questi animali è un canide?|Volpe|Iena|Lince|Procione
Quale di questi animali è un roditore?|Castoro|Riccio|Talpa|Coniglio
Quale di questi animali è un cetaceo?|Orca|Foca|Tricheco|Squalo
Quale serpente si gonfia il collo a cappuccio?|Cobra|Pitone|Vipera|Boa
Quante gobbe ha di solito un dromedario?|1|2|0|3
Quante gobbe ha di solito un cammello della Battriana?|2|1|3|0
Che tipo di animale è il narvalo?|Un cetaceo|Una foca|Un pesce|Un uccello
Qual è l’unico felino che vive in gruppi stabili chiamati branchi?|Leone|Tigre|Leopardo|Giaguaro
Quale felino è il più grande?|Tigre|Leone|Giaguaro|Puma
Quale animale è il simbolo del WWF?|Panda gigante|Tigre|Elefante|Orso polare
Come si chiama lo studio del comportamento animale?|Etologia|Geologia|Etnologia|Ecologia
Come si chiama lo studio degli uccelli?|Ornitologia|Entomologia|Erpetologia|Ittiologia
Come si chiama lo studio degli insetti?|Entomologia|Ornitologia|Micologia|Etologia
Come si chiama un animale che mangia solo vegetali?|Erbivoro|Carnivoro|Onnivoro|Insettivoro
Quale uccello è famoso per deporre le uova nel nido degli altri?|Cuculo|Merlo|Gazza|Picchio
Quale insetto si illumina nelle notti d’estate?|Lucciola|Cicala|Libellula|Maggiolino
`)

/* ---------- Matematica: calcoli esatti, creati dal programma ---------- */
{
  const near = (n, d) => [n + d[0], n + d[1], n + d[2]].map(String)
  const add = (q, n, d) => all.push([q, String(n), near(n, d), '', 'matematica'])
  for (const [a, b] of [[7, 8], [12, 12], [13, 7], [15, 6], [17, 5], [14, 9], [25, 16], [18, 11], [19, 6], [24, 25], [16, 15], [21, 14]]) add(`Quanto fa ${a} × ${b}?`, a * b, [10, -a > -b ? -a : -b, b])
  for (const [a, b] of [[144, 12], [91, 7], [225, 15], [132, 11], [96, 6], [168, 8], [153, 9], [400, 25]]) add(`Quanto fa ${a} : ${b}?`, a / b, [1, -1, 2])
  for (const [p, n] of [[10, 350], [20, 80], [25, 200], [50, 74], [75, 80], [15, 60], [5, 120], [30, 90], [40, 150], [12, 50]]) add(`Quanto è il ${p}% di ${n}?`, (p * n) / 100, [5, -3, 10])
  for (const n of [9, 11, 13, 15, 16, 20, 25]) add(`Qual è la radice quadrata di ${n * n}?`, n, [1, -1, 2])
  for (const [b, e] of [[2, 5], [2, 7], [2, 10], [3, 4], [5, 3], [4, 3], [10, 4]]) add(`Quanto fa ${b} elevato alla ${e}?`, b ** e, [b, -b, b ** (e - 1)])
  for (const [a, b, c] of [[3, 5, 20], [2, 7, 25], [4, -3, 21], [5, 10, 45], [6, -6, 30], [7, 2, 51], [8, 4, 60]]) add(`Quanto vale x se ${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${c}?`, (c - b) / a, [1, -1, 3])
  for (const [a, b, c] of [[5, 3, 4], [10, 2, 6], [20, 4, 5], [7, 6, 2]]) add(`Quanto fa ${a} + ${b} × ${c}?`, a + b * c, [(a + b) * c - a - b * c, 2, -2])
  for (const [a, b] of [[12, 18], [24, 36], [15, 25], [16, 40]]) { let x = a, y = b; while (y) [x, y] = [y, x % y]; add(`Qual è il massimo comune divisore di ${a} e ${b}?`, x, [-1, 1, 2]) }
  for (const [a, b, m] of [[4, 6, 12], [6, 8, 24], [5, 7, 35], [9, 12, 36]]) add(`Qual è il minimo comune multiplo di ${a} e ${b}?`, m, [a, -a, a * b === m ? b : a * b - m])
}
rows('matematica', `
Quanti lati ha un esagono?|6|5|7|8
Quanti lati ha un ottagono?|8|6|7|10
Quanti lati ha un pentagono?|5|6|4|8
Quanti lati ha un dodecagono?|12|10|20|11
Quanto misura la somma degli angoli interni di un triangolo?|180 gradi|360 gradi|90 gradi|270 gradi
Quanto misura la somma degli angoli interni di un quadrilatero?|360 gradi|180 gradi|540 gradi|270 gradi
Quanti gradi ha un angolo retto?|90|180|45|60
Come si chiama un angolo maggiore di 90 e minore di 180 gradi?|Ottuso|Acuto|Piatto|Retto
Qual è il nome preciso di un triangolo con tutti e tre i lati uguali?|Equilatero|Isoscele|Scaleno|Rettangolo
Come si chiama un triangolo con tutti i lati diversi?|Scaleno|Isoscele|Equilatero|Acutangolo
Come si chiama il lato opposto all’angolo retto in un triangolo rettangolo?|Ipotenusa|Cateto|Bisettrice|Mediana
In un triangolo rettangolo con cateti 3 e 4, quanto misura l’ipotenusa?|5|6|7|12
In un triangolo rettangolo con cateti 6 e 8, quanto misura l’ipotenusa?|10|12|14|9
Qual è il valore approssimato di pi greco?|3,14|2,71|1,61|3,41
Come si calcola l’area di un triangolo?|Base per altezza diviso 2|Base per altezza|Lato per lato|Base più altezza
Come si calcola l’area di un cerchio?|π r²|2 π r|π d|r² diviso 2
Come si calcola la circonferenza?|2 π r|π r²|π r|4 π r
Come si chiama il segmento che unisce il centro alla circonferenza?|Raggio|Diametro|Corda|Tangente
Quanto è il perimetro di un quadrato di lato 9?|36|81|18|27
Quanto è l’area di un quadrato di lato 9?|81|36|18|72
Quanto è il volume di un cubo di lato 3?|27|9|18|54
Quante facce ha un cubo?|6|8|12|4
Quanti spigoli ha un cubo?|12|8|6|10
Quanti vertici ha un cubo?|8|6|12|4
Quante facce ha una piramide a base quadrata, base compresa?|5|4|6|8
Qual è l’unico numero primo pari?|2|0|4|6
Quale di questi numeri è primo?|29|27|33|39
Quale di questi numeri si divide solo per 1 e per se stesso?|53|51|57|49
Quale di questi numeri non è primo?|91|89|97|83
Quale numero romano è L?|50|100|500|5
Quale numero romano è D?|500|50|100|1000
Che numero è MCMXC in cifre arabe?|1990|1890|2010|1910
Come si scrive 49 in numeri romani?|XLIX|IL|XXXXIX|LIX
Quanto fa un numero elevato a zero, se non è zero?|1|0|Il numero stesso|Infinito
Quanto fa −5 × −4?|20|−20|−9|9
Quanto fa 3 − 8?|−5|5|−11|11
Quanto fa un mezzo più un quarto?|Tre quarti|Due sesti|Un sesto|Un terzo
Quanto fa un mezzo per un mezzo?|Un quarto|Uno|Un mezzo|Due
Quale frazione equivale a 0,75?|3/4|2/3|4/5|7/5
Quale frazione equivale a 0,2?|1/5|1/2|2/5|1/20
Qual è la media di 4, 8 e 12?|8|6|10|24
Qual è la mediana di 3, 9, 4, 7 e 5?|5|4|7|9
Quanti minuti ci sono in due ore e mezza?|150|120|130|180
Quanti secondi ci sono in un’ora?|3600|360|6000|1440
Quanti centimetri ci sono in 2,5 metri?|250|25|2500|205
Quanti metri quadrati ci sono in un ettaro?|10.000|1.000|100|100.000
Quanti litri ci sono in un metro cubo?|1.000|100|10|10.000
Di chi è il teorema che lega l’ipotenusa alla somma dei quadrati dei cateti?|Pitagora|Euclide|Archimede|Talete
Chi scrisse gli «Elementi», il più famoso testo antico di geometria?|Euclide|Pitagora|Aristotele|Fibonacci
Quale matematico di Siracusa gridò «Eureka!», secondo la leggenda?|Archimede|Euclide|Pitagora|Zenone
Quale matematico pisano diffuse in Europa le cifre indo-arabe?|Fibonacci|Galileo|Tartaglia|Cardano
`)

/* ---------- Sport ---------- */
table('sport', 'In quale sport è diventato famoso questo nome: *?', `Jannik Sinner=Tennis;Roger Federer=Tennis;Serena Williams=Tennis;Michael Jordan=Pallacanestro;Kobe Bryant=Pallacanestro;LeBron James=Pallacanestro;Valentino Rossi=Motociclismo;Giacomo Agostini=Motociclismo;Michael Schumacher=Formula 1;Ayrton Senna=Formula 1;Lewis Hamilton=Formula 1;Federica Pellegrini=Nuoto;Michael Phelps=Nuoto;Gregorio Paltrinieri=Nuoto;Usain Bolt=Atletica leggera;Pietro Mennea=Atletica leggera;Marcell Jacobs=Atletica leggera;Marco Pantani=Ciclismo;Fausto Coppi=Ciclismo;Tadej Pogačar=Ciclismo;Alberto Tomba=Sci alpino;Sofia Goggia=Sci alpino;Valentina Vezzali=Scherma;Muhammad Ali=Pugilato;Mike Tyson=Pugilato;Tiger Woods=Golf;Simone Biles=Ginnastica artistica;Jury Chechi=Ginnastica artistica;Paola Egonu=Pallavolo;Andrea Zorzi=Pallavolo`)
table('sport', 'Quale città ha ospitato le Olimpiadi estive del *?', `1960=Roma;1964=Tokyo;1968=Città del Messico;1972=Monaco di Baviera;1976=Montréal;1980=Mosca;1988=Seul;1992=Barcellona;1996=Atlanta;2000=Sydney;2004=Atene;2008=Pechino;2012=Londra;2016=Rio de Janeiro;2024=Parigi`)
table('sport', 'In quale sport servono: *?', `le clavette=Ginnastica ritmica;il fioretto e la maschera=Scherma;la racchetta e il volano=Badminton;la pagaia e il paraspruzzi=Canoa;i pattini e il disco di gomma=Hockey su ghiaccio;la stecca e le biglie=Biliardo;la mazza e il guantone=Baseball;il pallino e le bocce=Bocce;il ferro 7 e il tee=Golf;la magnesite e l’imbrago=Arrampicata`)
rows('sport', `
Quanti giocatori per squadra sono in campo nella pallacanestro?|5|6|7|4
Quanti giocatori per squadra sono in campo nella pallavolo?|6|5|7|8
Quanti giocatori per squadra sono in vasca nella pallanuoto, portiere compreso?|7|6|8|11
Quanti giocatori per squadra sono in campo nella pallamano, portiere compreso?|7|6|5|9
Quanti cerchi ha il simbolo olimpico?|5|4|6|7
Ogni quanti anni si tengono le Olimpiadi estive?|4|2|5|3
In quale Paese nacquero le Olimpiadi antiche?|Grecia|Italia|Egitto|Turchia
In quale città si tennero le prime Olimpiadi moderne, nel 1896?|Atene|Parigi|Londra|Roma
Quanti chilometri è lunga circa una maratona?|42|40|50|21
Nel singolare maschile di uno Slam di tennis, quanti set servono per vincere una partita del tabellone principale?|3|2|4|5
Su quale superficie si gioca Wimbledon?|Erba|Terra rossa|Cemento|Sabbia
Su quale superficie si gioca il Roland Garros?|Terra rossa|Erba|Cemento|Parquet
In quale città si gioca lo Slam americano di tennis?|New York|Los Angeles|Miami|Chicago
Di che colore è la maglia del leader del Giro d’Italia?|Rosa|Gialla|Verde|Rossa
Di che colore è la maglia del leader del Tour de France?|Gialla|Rosa|Bianca|Rossa
Di che colore è la maglia del leader della Vuelta?|Rossa|Gialla|Rosa|Verde
Quale corsa ciclistica arriva a Sanremo?|Milano-Sanremo|Giro di Lombardia|Strade Bianche|Tirreno-Adriatico
In quale città ha sede la scuderia Ferrari di Formula 1?|Maranello|Modena|Imola|Fiorano Veronese
In quale circuito si corre il Gran Premio d’Italia di Formula 1?|Monza|Imola|Mugello|Misano
In quale circuito toscano corre la MotoGP?|Mugello|Misano|Monza|Vallelunga
Quanti punti vale un tiro da oltre l’arco nella pallacanestro?|3|2|1|4
Quanti punti vale un tiro libero nella pallacanestro?|1|2|3|0
Quanti punti vale una meta nel rugby a 15?|5|3|7|6
A quanti punti si vince di solito un set di pallavolo, con due di vantaggio?|25|21|15|30
Quale colore di cintura indossa chi inizia il judo?|Bianca|Gialla|Nera|Verde
Da quale Paese viene il judo?|Giappone|Cina|Corea|Thailandia
Da quale Paese viene il taekwondo?|Corea|Giappone|Cina|Vietnam
In quale sport si esegue l’«ippon»?|Judo|Pugilato|Lotta greco-romana|Sumo
In quale sport si dice «strike» quando cadono tutti i birilli al primo lancio?|Bowling|Curling|Biliardo|Bocce
Quanti birilli ci sono nel bowling?|10|9|12|8
Quante buche ha un percorso di golf completo?|18|9|12|20
In quale sport si scivola su una pista spazzando il ghiaccio?|Curling|Hockey|Pattinaggio|Slittino
Quale di queste gare non fa parte del triathlon?|Scherma|Nuoto|Ciclismo|Corsa
Quante gare ha il decathlon?|10|5|7|12
Quante gare ha il pentathlon moderno?|5|7|3|10
Quanti corridori ha una staffetta 4×100?|4|3|5|8
Quale stile di nuoto si fa a pancia in su?|Dorso|Rana|Farfalla|Stile libero
Quanto è lunga una vasca olimpica?|50 metri|25 metri|100 metri|33 metri
Chi vinse i 100 metri maschili a Tokyo 2020?|Marcell Jacobs|Usain Bolt|Fred Kerley|Andre De Grasse
Con quale altro atleta Gianmarco Tamberi divise l’oro nel salto in alto a Tokyo 2020?|Mutaz Barshim|Javier Sotomayor|Armand Duplantis|Bohdan Bondarenko
In quale specialità è campione Armand Duplantis?|Salto con l’asta|Salto in lungo|Salto in alto|Lancio del disco
Quali due località danno il nome alle Olimpiadi invernali del 2026?|Milano e Cortina|Torino e Sestriere|Bormio e Livigno|Roma e L’Aquila
Quale città italiana ospitò le Olimpiadi invernali del 2006?|Torino|Cortina d’Ampezzo|Milano|Trento
Quale squadra NBA ha sede a Los Angeles ed è famosa per la maglia giallo-viola?|Lakers|Bulls|Celtics|Warriors
In quale squadra NBA Michael Jordan vinse sei titoli?|Chicago Bulls|Los Angeles Lakers|Boston Celtics|New York Knicks
Quale nazionale di rugby esegue la haka Ka Mate?|Nuova Zelanda|Australia|Sudafrica|Scozia
Come si chiama la finale del campionato di football americano?|Super Bowl|World Series|Stanley Cup|Final Four
`)

/* ---------- Calcio ---------- */
table('calcio', 'Quale nazionale vinse i Mondiali di calcio del *?', `1930=Uruguay;1934=Italia;1938=Italia;1950=Uruguay;1954=Germania Ovest;1958=Brasile;1962=Brasile;1966=Inghilterra;1970=Brasile;1974=Germania Ovest;1978=Argentina;1982=Italia;1986=Argentina;1990=Germania Ovest;1994=Brasile;1998=Francia;2002=Brasile;2006=Italia;2010=Spagna;2014=Germania;2018=Francia;2022=Argentina;2026=Spagna`)
table('calcio', 'Con quale nazionale ha giocato *?', `Diego Armando Maradona=Argentina;Pelé=Brasile;Johan Cruijff=Paesi Bassi;Zinédine Zidane=Francia;Cristiano Ronaldo=Portogallo;Andrés Iniesta=Spagna;Roberto Baggio=Italia;Franz Beckenbauer=Germania Ovest;Zlatan Ibrahimović=Svezia;Luka Modrić=Croazia;Andrij Ševčenko=Ucraina;Samuel Eto’o=Camerun;Didier Drogba=Costa d’Avorio;George Weah=Liberia;Mohamed Salah=Egitto;Robert Lewandowski=Polonia;Erling Haaland=Norvegia;Luis Suárez=Uruguay;David Beckham=Inghilterra;Pavel Nedvěd=Repubblica Ceca;Khvicha Kvaratskhelia=Georgia;Kevin De Bruyne=Belgio`)
table('calcio', 'In quale città gioca in casa questa squadra: *?', `il Benfica=Lisbona;il Celtic=Glasgow;il Galatasaray=Istanbul;l’Ajax=Amsterdam;il Boca Juniors=Buenos Aires;l’Olympiacos=Il Pireo;il Bayern=Monaco di Baviera;il Betis=Siviglia;il Flamengo=Rio de Janeiro;l’Arsenal=Londra;l’Everton=Liverpool;la Sampdoria=Genova;il Rapid=Vienna;l’Atlético=Madrid;il Lech=Poznań`)
table('calcio', 'Qual è il soprannome di questa squadra: *?', `la Juventus=La Vecchia Signora;il Milan=Il Diavolo;l’Inter=Il Biscione;il Torino=Il Toro;il Genoa=Il Grifone;l’Atalanta=La Dea;il Napoli=I Partenopei;la Roma=La Lupa;la Lazio=Le Aquile;la Fiorentina=La Viola;il Verona=I Mastini`)
rows('calcio', `
Quanti giocatori per squadra iniziano una partita di calcio?|11|10|12|9
Quanto dura una partita di calcio, senza recupero?|90 minuti|80 minuti|100 minuti|60 minuti
Quanto dura l’intervallo di una partita, al massimo?|15 minuti|10 minuti|20 minuti|5 minuti
Quanto durano in tutto i tempi supplementari?|30 minuti|20 minuti|15 minuti|45 minuti
Da quale distanza si calcia un rigore?|11 metri|9 metri|12 metri|16 metri
Di che colore è il cartellino dell’espulsione?|Rosso|Giallo|Nero|Blu
Come si chiama la rete segnata nella propria porta?|Autogol|Contropiede|Fuorigioco|Golden goal
Come si chiamano tre gol dello stesso giocatore in una partita?|Tripletta|Doppietta|Poker|Manita
Che cosa significa la sigla VAR, in italiano?|Assistente arbitrale al video|Verifica automatica della rete|Valutazione dell’arbitro|Video analisi rapida
Quale nazionale ha vinto più Mondiali maschili?|Brasile|Germania|Italia|Argentina
Quante volte l’Italia ha vinto i Mondiali?|4|3|5|2
In quale Paese si giocarono i Mondiali del 1982 vinti dall’Italia?|Spagna|Messico|Italia|Argentina
In quale città si giocò la finale mondiale del 2006?|Berlino|Monaco di Baviera|Dortmund|Francoforte
Chi segnò il rigore decisivo nella finale mondiale del 2006?|Fabio Grosso|Andrea Pirlo|Alessandro Del Piero|Marco Materazzi
Chi era il commissario tecnico dell’Italia campione nel 2006?|Marcello Lippi|Enzo Bearzot|Arrigo Sacchi|Roberto Mancini
Chi era il commissario tecnico dell’Italia campione nel 1982?|Enzo Bearzot|Marcello Lippi|Dino Zoff|Azeglio Vicini
Chi fu il capocannoniere dei Mondiali del 1982?|Paolo Rossi|Marco Tardelli|Zico|Karl-Heinz Rummenigge
Chi fu il capocannoniere di Italia ’90?|Salvatore Schillaci|Roberto Baggio|Lothar Matthäus|Gary Lineker
Chi sbagliò l’ultimo rigore dell’Italia nella finale mondiale del 1994?|Roberto Baggio|Franco Baresi|Daniele Massaro|Demetrio Albertini
Contro quale nazionale Maradona segnò la «Mano de Dios»?|Inghilterra|Germania Ovest|Italia|Brasile
Chi ricevette un cartellino rosso per una testata nella finale del 2006?|Zinédine Zidane|Marco Materazzi|Thierry Henry|Patrick Vieira
Quale nazionale vinse gli Europei del 2020, giocati nel 2021?|Italia|Inghilterra|Spagna|Francia
In quale stadio l’Italia vinse la finale degli Europei nel 2021?|Wembley|San Siro|Olimpico di Roma|Allianz Arena
Quale nazionale vinse gli Europei del 2024?|Spagna|Inghilterra|Francia|Germania
Quale nazionale vinse a sorpresa gli Europei del 2004?|Grecia|Danimarca|Portogallo|Repubblica Ceca
Quale nazionale vinse a sorpresa gli Europei del 1992?|Danimarca|Grecia|Svezia|Germania
In quali tre Paesi si sono giocati i Mondiali del 2026?|Stati Uniti, Canada e Messico|Spagna, Portogallo e Marocco|Brasile, Argentina e Uruguay|Australia, Giappone e Corea
Quante squadre hanno partecipato ai Mondiali del 2026?|48|32|40|36
Chi ha perso la finale dei Mondiali del 2026?|Argentina|Francia|Inghilterra|Brasile
Chi è stato il capocannoniere dei Mondiali del 2026?|Kylian Mbappé|Lionel Messi|Erling Haaland|Lamine Yamal
Quale squadra ha vinto più Coppe dei Campioni e Champions League?|Real Madrid|Milan|Bayern Monaco|Liverpool
Quale squadra italiana ha vinto più Coppe dei Campioni e Champions League?|Milan|Juventus|Inter|Roma
Quale squadra italiana vinse il «triplete» nel 2010?|Inter|Milan|Juventus|Roma
Chi allenava l’Inter del triplete?|José Mourinho|Roberto Mancini|Rafael Benítez|Antonio Conte
Quale squadra italiana ha vinto più scudetti?|Juventus|Inter|Milan|Genoa
Come si chiama lo stadio di Milan e Inter dal nome di un ex calciatore?|Giuseppe Meazza|Artemio Franchi|Renato Dall’Ara|Luigi Ferraris
A chi è intitolato lo stadio del Napoli?|Diego Armando Maradona|San Paolo di Tarso|Dino Zoff|Attila Sallustro
In quale stadio gioca in casa il Barcellona?|Camp Nou|Santiago Bernabéu|Mestalla|San Mamés
In quale stadio gioca in casa il Real Madrid?|Santiago Bernabéu|Camp Nou|Metropolitano|Mestalla
In quale stadio gioca in casa il Liverpool?|Anfield|Old Trafford|Goodison Park|Stamford Bridge
In quale stadio gioca in casa il Manchester United?|Old Trafford|Anfield|Etihad Stadium|Villa Park
In quale squadra Francesco Totti giocò tutta la carriera in Serie A?|Roma|Lazio|Milan|Juventus
In quale squadra Paolo Maldini giocò tutta la carriera?|Milan|Inter|Juventus|Parma
Quale premio va ogni anno al miglior calciatore, assegnato da France Football?|Pallone d’oro|Scarpa d’oro|Guanto d’oro|Golden Boy
Quale portiere fu l’unico a vincere il Pallone d’oro, nel 1963?|Lev Jašin|Dino Zoff|Gordon Banks|Gianluigi Buffon
Chi vinse il Pallone d’oro nel 2006?|Fabio Cannavaro|Gianluigi Buffon|Ronaldinho|Zinédine Zidane
Chi vinse il Pallone d’oro nel 1993?|Roberto Baggio|Marco van Basten|Dennis Bergkamp|Hristo Stoičkov
Quale squadra inglese vinse a sorpresa la Premier League nel 2016?|Leicester City|Southampton|West Ham|Everton
Quale squadra vinse a sorpresa lo scudetto nel 1985?|Verona|Sampdoria|Cagliari|Bologna
Con quale squadra Gigi Riva vinse lo scudetto nel 1970?|Cagliari|Bologna|Fiorentina|Torino
In quale anno l’incidente aereo di Superga distrusse il Grande Torino?|1949|1939|1955|1961
`)

/* ---------- Storia ---------- */
table('storia', 'In che anno avvenne questo fatto: *?', `la scoperta dell’America di Colombo=1492;la presa della Bastiglia=1789;la proclamazione del Regno d’Italia=1861;l’inizio della Prima guerra mondiale=1914;la fine della Seconda guerra mondiale=1945;la caduta del Muro di Berlino=1989;la battaglia di Waterloo=1815;la dichiarazione d’indipendenza degli Stati Uniti=1776;il referendum che scelse la Repubblica in Italia=1946;la caduta dell’Impero romano d’Occidente=476;l’assassinio di Giulio Cesare=44 a.C.;l’incoronazione di Carlo Magno=800;la Rivoluzione russa=1917;l’affondamento del Titanic=1912;l’assassinio di John F. Kennedy=1963;la presa di Porta Pia=1870;la spedizione dei Mille=1860;la caduta di Costantinopoli in mano ottomana=1453;l’attacco alle Torri Gemelle=2001;l’entrata in guerra dell’Italia nel primo conflitto mondiale=1915;l’affissione delle tesi di Lutero=1517;la fondazione di Roma secondo la tradizione=753 a.C.;la crisi dei missili di Cuba=1962;l’entrata in vigore della Costituzione italiana=1948`)
table('storia', 'Chi era *?', `Cleopatra=Una regina d’Egitto;Nerone=Un imperatore romano;Spartaco=Un gladiatore ribelle;Annibale=Un generale cartaginese;Marco Polo=Un viaggiatore veneziano;Giovanna d’Arco=Un’eroina francese;Winston Churchill=Un primo ministro britannico;Camillo Benso di Cavour=Uno statista piemontese;Lorenzo de’ Medici=Un signore di Firenze;Tutankhamon=Un faraone;Attila=Un re degli Unni;Abraham Lincoln=Un presidente degli Stati Uniti;Nelson Mandela=Un leader sudafricano;Simón Bolívar=Un liberatore del Sud America;Gengis Khan=Un condottiero mongolo;Pericle=Uno statista ateniese`)
rows('storia', `
Chi fu il primo imperatore romano?|Augusto|Giulio Cesare|Nerone|Traiano
Chi fu il primo re di Roma secondo la leggenda?|Romolo|Numa Pompilio|Tarquinio Prisco|Anco Marzio
Quanti furono i re di Roma secondo la tradizione?|7|5|12|10
Chi fu l’ultimo re di Roma?|Tarquinio il Superbo|Servio Tullio|Romolo|Anco Marzio
Sotto quale imperatore l’Impero romano raggiunse la massima estensione?|Traiano|Augusto|Adriano|Costantino
Quale fiume attraversò Cesare dicendo «Il dado è tratto»?|Rubicone|Tevere|Po|Reno
Contro quale città Roma combatté le guerre puniche?|Cartagine|Atene|Sparta|Alessandria
Con quali animali Annibale attraversò le Alpi?|Elefanti|Cammelli|Leoni|Bufali
Quale vulcano seppellì Pompei?|Vesuvio|Etna|Stromboli|Vulcano
In che anno il Vesuvio distrusse Pompei?|79 d.C.|64 d.C.|476 d.C.|14 d.C.
Quale imperatore fece costruire un vallo nel nord dell’Inghilterra?|Adriano|Nerone|Claudio|Commodo
Quale civiltà costruì le piramidi di Giza?|Egizi|Maya|Romani|Persiani
Quale stele permise di decifrare i geroglifici?|Stele di Rosetta|Codice di Hammurabi|Stele di Axum|Disco di Festo
Quale antico popolo inventò la scrittura cuneiforme?|Sumeri|Fenici|Etruschi|Greci
Quale popolo abitava l’odierna Toscana prima dei Romani?|Etruschi|Sanniti|Galli|Sardi
Quale città greca era famosa per la sua educazione militare?|Sparta|Atene|Corinto|Tebe
Con quale stratagemma i Greci entrarono a Troia, secondo il mito?|Un cavallo di legno|Un tunnel|Una nave nera|Una finta tregua
In quale battaglia del 490 a.C. gli Ateniesi sconfissero i Persiani?|Maratona|Termopili|Salamina|Canne
Dove nacque la democrazia antica?|Atene|Roma|Sparta|Cartagine
Chi comandava la spedizione dei Mille?|Giuseppe Garibaldi|Giuseppe Mazzini|Cavour|Nino Bixio
Da quale città partirono i Mille?|Quarto, presso Genova|Marsala|Torino|Livorno
Chi fu il primo re d’Italia nel 1861?|Vittorio Emanuele II|Umberto I|Carlo Alberto|Vittorio Emanuele III
Qual era la capitale d’Italia nel 1861?|Torino|Roma|Firenze|Milano
Quale città fu capitale d’Italia dal 1865 al 1871?|Firenze|Torino|Milano|Napoli
Chi fu il primo presidente della Repubblica eletto secondo la Costituzione, nel 1948?|Luigi Einaudi|Enrico De Nicola|Alcide De Gasperi|Giovanni Gronchi
In quale giorno si festeggia la Liberazione in Italia?|25 aprile|2 giugno|1° maggio|4 novembre
In quale giorno si festeggia la Repubblica italiana?|2 giugno|25 aprile|17 marzo|4 novembre
In quale anno le donne italiane votarono per la prima volta alle elezioni politiche?|1946|1919|1968|1936
Su quale isola morì Napoleone?|Sant’Elena|Elba|Corsica|Capri
Su quale isola nacque Napoleone?|Corsica|Sardegna|Elba|Malta
Quale re di Francia fu ghigliottinato nel 1793?|Luigi XVI|Luigi XIV|Luigi XV|Carlo X
Quale re francese era chiamato «Re Sole»?|Luigi XIV|Luigi XVI|Enrico IV|Francesco I
Quale re inglese ebbe sei mogli?|Enrico VIII|Enrico V|Riccardo III|Giacomo I
Come si chiamavano le navi di Colombo nel 1492?|Niña, Pinta e Santa María|Victoria, Trinidad e Concepción|Mayflower, Endeavour e Beagle|Santa Fe, Isabela e Pinta
In quale città italiana nacque, secondo la maggior parte degli storici, Cristoforo Colombo?|Genova|Venezia|Pisa|Napoli
Da quale navigatore prende il nome l’America?|Amerigo Vespucci|Cristoforo Colombo|Ferdinando Magellano|Vasco da Gama
Quale spedizione compì il primo giro del mondo?|Quella partita con Magellano|Quella di Colombo|Quella di Vasco da Gama|Quella di Cook
Quale impero precolombiano aveva come capitale Cusco?|Inca|Aztechi|Maya|Olmechi
Quale impero aveva come capitale Tenochtitlan?|Aztechi|Inca|Maya|Toltechi
Chi inventò la stampa a caratteri mobili in Europa?|Johannes Gutenberg|Aldo Manuzio|Leonardo da Vinci|Martin Lutero
Quale malattia uccise circa un terzo degli europei nel Trecento?|Peste nera|Vaiolo|Colera|Influenza spagnola
Quale evento fece scoppiare la Prima guerra mondiale?|L’attentato di Sarajevo|L’invasione della Polonia|Pearl Harbor|La marcia su Roma
Quale invasione fece iniziare la Seconda guerra mondiale in Europa?|Quella della Polonia|Quella della Francia|Quella dell’Unione Sovietica|Quella del Belgio
In quale regione francese avvenne lo sbarco del 6 giugno 1944?|Normandia|Bretagna|Provenza|Aquitania
Su quale città fu sganciata la prima bomba atomica usata in guerra?|Hiroshima|Nagasaki|Tokyo|Osaka
Quale attacco portò gli Stati Uniti nella Seconda guerra mondiale?|Pearl Harbor|Midway|Dunkerque|Stalingrado
In quale città si tenne il grande processo ai gerarchi nazisti nel 1945-46?|Norimberga|Berlino|Monaco di Baviera|Vienna
In quale secolo visse Dante Alighieri per la maggior parte della vita?|XIII|XV|XVI|XI
In quale secolo ci fu la Rivoluzione francese?|XVIII|XVII|XIX|XVI
Che cosa scoprì Howard Carter nel 1922?|La tomba di Tutankhamon|La città di Troia|Machu Picchu|La Stele di Rosetta
Quale nave salpò nel 1620 con i Padri Pellegrini?|Mayflower|Santa María|Titanic|Bounty
Chi guidò l’India all’indipendenza con la nonviolenza?|Gandhi|Nehru|Tagore|Ambedkar
Chi disse «I have a dream» nel 1963?|Martin Luther King|Malcolm X|John F. Kennedy|Barack Obama
Quale città fu divisa da un muro dal 1961 al 1989?|Berlino|Vienna|Varsavia|Praga
Chi era il leader sovietico della perestrojka?|Michail Gorbačëv|Leonid Brežnev|Nikita Chruščëv|Boris El’cin
Quale trattato del 1957 creò la Comunità economica europea?|Trattato di Roma|Trattato di Maastricht|Trattato di Versailles|Trattato di Lisbona
Quale trattato chiuse la guerra tra gli Alleati e la Germania nel 1919?|Trattato di Versailles|Trattato di Roma|Patto di Varsavia|Trattato di Vienna
In quale anno le banconote in euro entrarono in circolazione?|2002|1999|2000|2004
Quale antica via collegava Roma a Brindisi?|Via Appia|Via Aurelia|Via Flaminia|Via Emilia
Come si chiamavano le quattro repubbliche marinare più note?|Venezia, Genova, Pisa e Amalfi|Venezia, Napoli, Bari e Pisa|Genova, Livorno, Ancona e Trieste|Amalfi, Palermo, Gaeta e Venezia
`)

/* ---------- Intrattenimento ---------- */
table('intrattenimento', 'Chi ha diretto il film «*»?', `La vita è bella=Roberto Benigni;Titanic=James Cameron;Pulp Fiction=Quentin Tarantino;Inception=Christopher Nolan;Schindler’s List=Steven Spielberg;Il gladiatore=Ridley Scott;La dolce vita=Federico Fellini;Per un pugno di dollari=Sergio Leone;La grande bellezza=Paolo Sorrentino;Psyco=Alfred Hitchcock;Shining=Stanley Kubrick;Taxi Driver=Martin Scorsese;Nuovo Cinema Paradiso=Giuseppe Tornatore;Il padrino=Francis Ford Coppola;Ladri di biciclette=Vittorio De Sica;Profondo rosso=Dario Argento;La città incantata=Hayao Miyazaki;La Compagnia dell’Anello=Peter Jackson;Forrest Gump=Robert Zemeckis;Edward mani di forbice=Tim Burton`)
table('intrattenimento', 'Chi ha cantato «*» nella versione originale?', `Azzurro=Adriano Celentano;Albachiara=Vasco Rossi;Certe notti=Ligabue;La solitudine=Laura Pausini;Volare (Nel blu dipinto di blu)=Domenico Modugno;Felicità=Al Bano e Romina Power;Bohemian Rhapsody=Queen;Thriller=Michael Jackson;Like a Virgin=Madonna;Let It Be=The Beatles;Smells Like Teen Spirit=Nirvana;Shape of You=Ed Sheeran;Rolling in the Deep=Adele;Zitti e buoni=Måneskin;Dancing Queen=ABBA;Hotel California=Eagles;Satisfaction=The Rolling Stones;La canzone del sole=Lucio Battisti;50 Special=Lùnapop;Attenti al lupo=Lucio Dalla`)
table('intrattenimento', 'Quale attore interpreta questo personaggio al cinema: *?', `Jack Sparrow=Johnny Depp;Iron Man nei film Marvel=Robert Downey Jr.;Harry Potter=Daniel Radcliffe;Rocky Balboa=Sylvester Stallone;Indiana Jones=Harrison Ford;Forrest Gump=Tom Hanks;Neo in Matrix=Keanu Reeves;Ugo Fantozzi=Paolo Villaggio;Terminator=Arnold Schwarzenegger;Wolverine negli X-Men=Hugh Jackman;Massimo Decimo Meridio=Russell Crowe;John McClane in Die Hard=Bruce Willis`)
table('intrattenimento', 'Chi ha scritto «*»?', `Harry Potter=J.K. Rowling;Il nome della rosa=Umberto Eco;I promessi sposi=Alessandro Manzoni;Il piccolo principe=Antoine de Saint-Exupéry;It=Stephen King;Gomorra=Roberto Saviano;Pinocchio=Carlo Collodi;Il codice da Vinci=Dan Brown;Cuore=Edmondo De Amicis;Assassinio sull’Orient Express=Agatha Christie;Il Trono di Spade (Cronache del ghiaccio e del fuoco)=George R.R. Martin;La forma dell’acqua, con Montalbano=Andrea Camilleri`)
rows('intrattenimento', `
Come si chiama la famiglia gialla protagonista di una celebre serie animata?|Simpson|Griffin|Flintstone|Addams
In quale città immaginaria vivono i Simpson?|Springfield|Quahog|South Park|Bedrock
Come si chiama il cowboy di Toy Story?|Woody|Buzz|Rex|Andy
Che pesce è Nemo?|Pesce pagliaccio|Pesce palla|Pesce rosso|Pesce spada
Come si chiama la sorella di Elsa in Frozen?|Anna|Ariel|Belle|Merida
Come si chiama il leoncino protagonista de «Il re leone»?|Simba|Mufasa|Scar|Pumbaa
Come si chiama il pupazzo di neve di Frozen?|Olaf|Sven|Kristoff|Hans
Quale serie racconta la storia di un professore di chimica che si mette a produrre droga?|Breaking Bad|Better Call Saul|Narcos|Ozark
In quale serie una banda in tuta rossa indossa maschere di Dalí?|La casa di carta|Squid Game|Lupin|Peaky Blinders
Da quale Paese viene la serie «Squid Game»?|Corea del Sud|Giappone|Cina|Thailandia
In quale serie compare il Sottosopra?|Stranger Things|Dark|Lost|The Walking Dead
In quale città è ambientata la serie «Friends»?|New York|Los Angeles|Chicago|Boston
Quale commissario siciliano è interpretato in TV da Luca Zingaretti?|Montalbano|Rex|Cattani|Ricciardi
In quale città si svolge il Festival della canzone italiana?|Sanremo|Rimini|Verona|Napoli
Quale gruppo italiano vinse l’Eurovision nel 2021?|Måneskin|Il Volo|Pooh|Negramaro
In quale città italiana si tiene la Mostra internazionale d’arte cinematografica?|Venezia|Roma|Torino|Taormina
Qual è il premio principale del Festival di Cannes?|Palma d’oro|Leone d’oro|Orso d’oro|Oscar
Qual è il premio principale della Mostra di Venezia?|Leone d’oro|Palma d’oro|Orso d’oro|David di Donatello
Come si chiama la bacchetta più potente di Harry Potter?|Bacchetta di sambuco|Bacchetta di fenice|Bacchetta di quercia|Bacchetta d’argento
In quale casa di Hogwarts viene smistato Harry Potter?|Grifondoro|Serpeverde|Corvonero|Tassorosso
Chi è il padre di Luke Skywalker?|Dart Fener|Obi-Wan Kenobi|Yoda|Han Solo
Di quale metallo è fatto lo scudo di Capitan America?|Vibranio|Adamantio|Titanio|Acciaio
Qual è il vero nome di Batman?|Bruce Wayne|Clark Kent|Peter Parker|Tony Stark
Qual è il vero nome di Spider-Man?|Peter Parker|Bruce Banner|Clark Kent|Steve Rogers
Come si chiama l’amico alto e un po’ goffo di Topolino?|Pippo|Gambadilegno|Paperone|Pluto
Come si chiamano i nipoti di Paperino?|Qui, Quo e Qua|Tip e Tap|Cip e Ciop|Gus e Jaq
Come si chiama l’idraulico con i baffi della Nintendo?|Mario|Wario|Link|Kirby
Come si chiama il fratello di Super Mario?|Luigi|Toad|Yoshi|Bowser
Qual è il primo Pokémon che Ash riceve dal professor Oak?|Pikachu|Charizard|Bulbasaur|Squirtle
In quale videogioco si costruisce con blocchi cubici?|Minecraft|Fortnite|FIFA|Tetris
In quale gioco da tavolo si comprano strade e alberghi?|Monopoli|Risiko|Cluedo|Scarabeo
In quale gioco da tavolo si scopre chi è l’assassino, l’arma e la stanza?|Cluedo|Risiko|Monopoli|Taboo
Chi compose «Le quattro stagioni»?|Antonio Vivaldi|Giuseppe Verdi|Mozart|Beethoven
Chi compose l’«Aida»?|Giuseppe Verdi|Giacomo Puccini|Gioachino Rossini|Vincenzo Bellini
Chi compose la «Tosca»?|Giacomo Puccini|Giuseppe Verdi|Gaetano Donizetti|Pietro Mascagni
Chi ha composto le musiche di «Per un pugno di dollari»?|Ennio Morricone|Nino Rota|Hans Zimmer|John Williams
Quante corde ha di solito una chitarra classica?|6|4|5|7
Come si chiamava il cantante dei Queen?|Freddie Mercury|Brian May|David Bowie|Elton John
`)

/* ---------- Natura ---------- */
table('natura', 'Da quale pianta si ricava *?', `il sughero=Quercia da sughero;il cioccolato=Cacao;la tequila=Agave;la liquirizia=Glycyrrhiza glabra;il lino per i tessuti=Lino;la gomma naturale=Hevea brasiliensis;il tofu=Soia;l’incenso=Boswellia;il papiro degli antichi Egizi=Cyperus papyrus;la polenta gialla=Mais;il bulgur=Grano duro`)
rows('natura', `
Come si chiama la parte maschile del fiore che produce il polline?|Stame|Pistillo|Petalo|Sepalo
Come si chiama la parte femminile del fiore?|Pistillo|Stame|Sepalo|Stelo
Come si chiama il trasporto del polline da un fiore all’altro?|Impollinazione|Germinazione|Fotosintesi|Traspirazione
Come si chiama l’inizio della crescita di un seme?|Germinazione|Impollinazione|Fioritura|Potatura
`)
table('natura', 'In quale Paese si trova *?', `il parco di Yellowstone=Stati Uniti;il parco del Serengeti=Tanzania;il parco Kruger=Sudafrica;il vulcano Popocatépetl=Messico;il vulcano Eyjafjallajökull=Islanda;il vulcano Krakatoa=Indonesia;il deserto del Negev=Israele;la maggior parte della foresta amazzonica=Brasile;l’altopiano della Cappadocia=Turchia;la Grande barriera corallina=Australia;i laghi di Plitvice=Croazia;il parco dei Fiordland=Nuova Zelanda`)
table('natura', 'In quale regione si trova *?', `la parte del Parco del Pollino in provincia di Potenza=Basilicata;il Parco nazionale delle Cinque Terre=Liguria;il Parco nazionale del Vesuvio=Campania;il Parco nazionale del Gargano=Puglia;il Parco nazionale dell’Aspromonte=Calabria;il Gran Sasso, con il Corno Grande=Abruzzo;il massiccio del Gennargentu=Sardegna;la cascata delle Marmore=Umbria;il monte Etna=Sicilia;la laguna di Venezia=Veneto`)
rows('natura', `
Come si chiama il processo con cui le piante producono zuccheri grazie alla luce?|Fotosintesi|Respirazione|Digestione|Fermentazione
Quale pigmento rende verdi le foglie?|Clorofilla|Carotene|Melanina|Emoglobina
Quale gas liberano le piante con la fotosintesi?|Ossigeno|Anidride carbonica|Azoto|Metano
Come si chiamano gli alberi che perdono le foglie in autunno?|Caducifoglie|Sempreverdi|Succulente|Rampicanti
Quale di questi alberi perde le foglie in autunno?|Faggio|Abete rosso|Leccio|Cipresso
Quale di questi alberi è sempreverde?|Leccio|Betulla|Pioppo|Acero
Quale conifera perde gli aghi in autunno?|Larice|Pino|Abete|Cipresso
Quale fiore segue il sole da giovane?|Girasole|Tulipano|Papavero|Margherita
Quale fiore dà lo zafferano?|Croco|Giglio|Iris|Ginestra
Da quale pianta si ricava la vaniglia?|Un’orchidea|Una rosa|Una palma|Un cactus
Quale pianta cresce più velocemente tra queste?|Bambù|Quercia|Olivo|Cactus
Quale parte della pianta è la carota?|Radice|Fusto|Foglia|Frutto
Quale parte della pianta è la patata?|Tubero, cioè un fusto|Radice|Frutto|Seme
Dal punto di vista botanico, che cos’è il pomodoro?|Un frutto|Una radice|Un fiore|Un tubero
Da quale parte del cotone si ricava la fibra?|Dai peli dei semi|Dalla corteccia|Dalle radici|Dai petali
Come si contano gli anni di un albero tagliato?|Dagli anelli del tronco|Dal numero di rami|Dalle foglie|Dalle radici
Come si chiama un organismo formato da un fungo e un’alga insieme?|Lichene|Muschio|Felce|Corallo
Quale fungo rosso con macchie bianche è velenoso?|Amanita muscaria|Porcino|Finferlo|Prataiolo
Quale di questi funghi è mortale?|Amanita phalloides|Porcino|Finferlo|Chiodino ben cotto
Che cosa sono i coralli?|Animali|Piante|Rocce|Funghi
Come si chiama la roccia fusa quando esce dal vulcano?|Lava|Magma|Cenere|Basalto
Come si chiama la roccia fusa sotto la superficie?|Magma|Lava|Lapillo|Pomice
Quale roccia vulcanica può galleggiare sull’acqua?|Pomice|Granito|Marmo|Ossidiana
Da quale roccia deriva il marmo?|Calcare|Granito|Arenaria|Basalto
Che tipo di roccia è il granito?|Magmatica|Sedimentaria|Metamorfica|Organica
Come si chiamano le formazioni che scendono dal soffitto delle grotte?|Stalattiti|Stalagmiti|Geyser|Fiordi
Come si chiamano le formazioni che salgono dal pavimento delle grotte?|Stalagmiti|Stalattiti|Morene|Faraglioni
Come si chiama un getto intermittente di acqua bollente dal terreno?|Geyser|Cascata|Fiordo|Maremoto
Come si chiama il valore che indica quanto è forte un terremoto in base all’energia liberata?|Magnitudo|Epicentro|Ipocentro|Frequenza
Quale scala misura i danni di un terremoto?|Mercalli|Richter|Beaufort|Celsius
Quale scala misura la forza del vento?|Beaufort|Richter|Mohs|Mercalli
Come si chiama il punto della superficie sopra l’origine di un terremoto?|Epicentro|Ipocentro|Cratere|Faglia
Come si chiama l’onda gigante provocata da un terremoto sottomarino?|Tsunami|Tornado|Uragano|Marea
Quale vento caldo soffia da sud-est verso l’Italia?|Scirocco|Maestrale|Tramontana|Bora
Quale vento freddo soffia forte a Trieste?|Bora|Scirocco|Libeccio|Ponente
Da dove soffia la tramontana?|Nord|Sud|Est|Ovest
Da dove soffia il maestrale?|Nord-ovest|Nord-est|Sud-ovest|Sud-est
Quale fenomeno segue sempre un fulmine?|Il tuono|La grandine|L’arcobaleno|La nebbia
Durante un temporale lontano, che cosa si percepisce prima?|Il lampo|Il tuono|Tutti e due insieme|Dipende dal vento
Come si chiamano le luci colorate nei cieli polari?|Aurore|Comete|Eclissi|Meteore
In quale emisfero si vede l’aurora boreale?|Nord|Sud|In tutti e due|All’equatore
Come si chiama una nuvola a contatto con il suolo?|Nebbia|Brina|Rugiada|Foschia di sabbia
Quale tipo di nuvola porta di solito i temporali?|Cumulonembo|Cirro|Strato|Cirrocumulo
Come si chiama il ghiaccio che si forma sull’erba nelle notti fredde?|Brina|Rugiada|Grandine|Neve
Quale stagione inizia in Italia con il solstizio di giugno?|Estate|Primavera|Autunno|Inverno
Quale stagione inizia in Italia con l’equinozio di settembre?|Autunno|Estate|Inverno|Primavera
Quando è estate in Italia, che stagione è in Australia?|Inverno|Estate|Primavera|Autunno
Qual è il giorno più corto dell’anno in Italia?|Il solstizio di dicembre|Il solstizio di giugno|L’equinozio di marzo|Capodanno
Quale percentuale della superficie terrestre è coperta dall’acqua, circa?|71%|50%|60%|90%
Quale foresta è la più estesa del mondo tra quelle pluviali?|Amazzonia|Foresta del Congo|Foresta Nera|Foresta del Borneo
Come si chiama il bosco di conifere del nord di Russia e Canada?|Taiga|Savana|Steppa|Macchia
Come si chiama la pianura gelata con muschi e licheni del Grande Nord?|Tundra|Taiga|Savana|Pampa
Come si chiama la prateria africana con pochi alberi?|Savana|Tundra|Pampa|Steppa
Come si chiama la vegetazione di arbusti sempreverdi delle coste italiane?|Macchia mediterranea|Tundra|Giungla|Brughiera
Come si chiama la foce di un fiume divisa in più rami?|Delta|Estuario|Affluente|Sorgente
Come si chiama un fiume che si getta in un altro fiume?|Affluente|Emissario|Delta|Estuario
Come si chiama una valle invasa dal mare, tipica della Norvegia?|Fiordo|Laguna|Atollo|Canyon
Come si chiama un’isola ad anello formata dai coralli?|Atollo|Fiordo|Arcipelago|Istmo
Qual è stato il primo parco nazionale istituito in Italia, nel 1922?|Gran Paradiso|Stelvio|Circeo|Pollino
Quale animale è il simbolo del Parco nazionale del Gran Paradiso?|Stambecco|Orso|Lupo|Aquila
Quale parco italiano protegge l’orso bruno marsicano?|Abruzzo, Lazio e Molise|Gargano|Cinque Terre|Asinara
Quale strato della Terra si trova sotto la crosta?|Mantello|Nucleo esterno|Nucleo interno|Atmosfera
Di quale metallo è fatto soprattutto il nucleo della Terra?|Ferro|Oro|Rame|Alluminio
Come si chiamava il supercontinente che riuniva quasi tutte le terre?|Pangea|Atlantide|Eurasia|Oceania
Quale pietra preziosa verde è una varietà di berillo?|Smeraldo|Rubino|Zaffiro|Ametista
Quale pietra preziosa rossa è una varietà di corindone?|Rubino|Zaffiro|Smeraldo|Topazio
Di che colore è di solito l’ametista?|Viola|Verde|Rosso|Giallo
Da che cosa nasce l’ambra?|Resina fossile|Sabbia fusa|Lava|Conchiglie
`)

/* ---------- Informatica ---------- */
table('informatica', 'Che cosa significa la sigla *?', `CPU=Unità centrale di elaborazione;RAM=Memoria ad accesso casuale;URL=Localizzatore uniforme di risorse;HTML=Linguaggio di marcatura per ipertesti;USB=Bus seriale universale;GPS=Sistema di posizionamento globale;LAN=Rete locale;VPN=Rete privata virtuale;PDF=Formato di documento portatile;SSD=Unità a stato solido;GPU=Unità di elaborazione grafica;DNS=Sistema dei nomi di dominio;AI=Intelligenza artificiale;SMS=Servizio di messaggi brevi;OCR=Riconoscimento ottico dei caratteri;IoT=Internet delle cose;API=Interfaccia di programmazione delle applicazioni;SQL=Linguaggio di interrogazione strutturato;CSS=Fogli di stile a cascata;NFC=Comunicazione a corto raggio`)
table('informatica', 'Chi è legato alla nascita di questa azienda o progetto: *?', `Microsoft=Bill Gates e Paul Allen;Apple=Steve Jobs e Steve Wozniak;Facebook=Mark Zuckerberg;Amazon=Jeff Bezos;Google=Larry Page e Sergey Brin;il World Wide Web=Tim Berners-Lee;il kernel Linux=Linus Torvalds;Wikipedia=Jimmy Wales e Larry Sanger;Telegram=Pavel e Nikolaj Durov;Spotify=Daniel Ek e Martin Lorentzon`)
table('informatica', 'Che tipo di programma è *?', `Excel=Foglio di calcolo;Word=Elaboratore di testi;PowerPoint=Presentazioni;Photoshop=Fotoritocco;Chrome=Browser;Windows=Sistema operativo;Firefox=Browser;Android=Sistema operativo;Outlook=Posta elettronica;AutoCAD=Disegno tecnico;Premiere Pro=Montaggio video;MySQL=Database`)
rows('informatica', `
Quanti bit ci sono in un byte?|8|4|16|10
Quanti valori può avere un bit?|2|8|10|1
Quali cifre usa il sistema binario?|0 e 1|1 e 2|Da 0 a 7|Da 0 a 9
Come si scrive 5 in binario?|101|110|100|111
Come si scrive 8 in binario?|1000|0111|1100|1010
Quanti byte ci sono in un kibibyte?|1024|1000|512|2048
Quale di queste unità è la più grande?|Terabyte|Gigabyte|Megabyte|Kilobyte
Quale memoria perde i dati quando si spegne il computer?|RAM|SSD|Disco rigido|Chiavetta USB
Quale componente esegue le istruzioni dei programmi?|Processore|Monitor|Alimentatore|Tastiera
Su quale componente si collegano tutti gli altri?|Scheda madre|Scheda video|Ventola|Mouse
Quale di questi è un dispositivo di input?|Tastiera|Monitor|Stampante|Altoparlante
Quale di questi è un dispositivo di output?|Monitor|Mouse|Microfono|Scanner
Quale di questi è un sistema operativo?|Linux|Python|Firefox|Excel
Quale di questi è un linguaggio di programmazione?|Python|Android|Chrome|Bluetooth
Quale azienda sviluppa Windows?|Microsoft|Apple|Google|IBM
Quale azienda produce l’iPhone?|Apple|Samsung|Google|Nokia
Quale azienda possiede YouTube?|Google|Meta|Microsoft|Amazon
Quale azienda possiede WhatsApp e Instagram?|Meta|Google|Apple|Microsoft
In che anno fu presentato il primo iPhone?|2007|2005|2010|2003
In che anno nacque Facebook?|2004|2001|2008|2010
Quale scorciatoia copia il testo selezionato in Windows?|Ctrl + C|Ctrl + V|Ctrl + X|Ctrl + Z
Quale scorciatoia incolla in Windows?|Ctrl + V|Ctrl + C|Ctrl + P|Ctrl + A
Quale scorciatoia annulla l’ultima azione in Windows?|Ctrl + Z|Ctrl + Y|Ctrl + S|Ctrl + N
Quale scorciatoia salva il documento in Windows?|Ctrl + S|Ctrl + A|Ctrl + F|Ctrl + P
Che cosa fa Ctrl + F in quasi tutti i programmi?|Cerca nel testo|Chiude il programma|Stampa|Formatta il disco
Quale simbolo c’è sempre in un indirizzo email?|@|#|&|%
Come si chiama la posta indesiderata?|Spam|Cookie|Cloud|Cache
Come si chiama la truffa che imita un sito vero per rubare le password?|Phishing|Streaming|Backup|Debug
Come si chiama un programma che blocca i file e chiede un riscatto?|Ransomware|Firewall|Browser|Driver
Come si chiama la protezione che decide quale traffico di rete far passare e quale bloccare?|Firewall|Router|Cookie|Modem
Come si chiama la copia di sicurezza dei dati?|Backup|Download|Upload|Reset
Che cosa indica il lucchetto accanto all’indirizzo di un sito?|Che la connessione è cifrata|Che il sito è sempre onesto|Che il sito è a pagamento|Che il sito è bloccato
Come si chiama l’accesso con password più un secondo controllo?|Autenticazione a due fattori|Accesso anonimo|Doppio clic|Navigazione privata
Quale apparecchio distribuisce la connessione ai dispositivi di casa?|Router|Scanner|Monitor|Webcam
Quale tecnologia collega senza fili le cuffie al telefono?|Bluetooth|Ethernet|HDMI|USB
Quale cavo porta audio e video dal computer al televisore?|HDMI|Ethernet|VGA|Jack
Quale estensione ha di solito un’immagine fotografica?|.jpg|.mp3|.txt|.exe
Quale estensione ha di solito un file musicale?|.mp3|.jpg|.docx|.zip
Quale formato comprime più file in uno solo?|.zip|.png|.txt|.mp4
Quale formato immagine permette le animazioni ed è popolare per i meme?|GIF|BMP|WAV|CSV
Come si chiama lo spazio di archiviazione raggiungibile via internet?|Cloud|Cache|Desktop|Kernel
Come si chiamano i piccoli file che i siti salvano nel browser?|Cookie|Virus|Font|Pixel
Come si chiama il singolo punto di un’immagine digitale?|Pixel|Byte|Vettore|Frame
Quali tre colori formano le immagini sullo schermo?|Rosso, verde e blu|Rosso, giallo e blu|Ciano, magenta e giallo|Bianco, nero e grigio
Come si chiama un errore in un programma?|Bug|Byte|Boot|Blog
Come si chiama la ricerca e correzione degli errori in un programma?|Debug|Backup|Login|Download
Come si chiama una serie ordinata di istruzioni per risolvere un problema?|Algoritmo|Pixel|Protocollo|Server
Come si chiama un software di cui chiunque può leggere e modificare il codice?|Open source|Shareware|Malware|Firmware
Chi è considerata la prima programmatrice della storia?|Ada Lovelace|Grace Hopper|Marie Curie|Margaret Hamilton
Chi progettò la «macchina analitica» nell’Ottocento?|Charles Babbage|Alan Turing|Blaise Pascal|John von Neumann
Quale matematico contribuì a decifrare il codice Enigma?|Alan Turing|Bill Gates|Charles Babbage|Kurt Gödel
A che cosa serve il test di Turing?|A capire se una macchina sembra umana|A misurare la velocità di un computer|A trovare virus|A provare la memoria
Come si chiamava il computer IBM che batté Kasparov a scacchi nel 1997?|Deep Blue|Watson|AlphaGo|HAL 9000
Quale programma di Google DeepMind batté Lee Sedol a Go nel 2016?|AlphaGo|Deep Blue|Siri|Stockfish
Quale azienda italiana presentò nel 1965 la Programma 101?|Olivetti|Fiat|Telecom|Zanussi
Quale rete degli anni Sessanta è l’antenata di Internet?|ARPANET|Ethernet|Minitel|Intranet
In quale centro di ricerca nacque il World Wide Web?|CERN|NASA|MIT|CNR
Che cosa significa la sigla «www»?|World Wide Web|World Web Window|Wide Web World|Web World Wide
Quale azienda ha creato ChatGPT?|OpenAI|Google|Meta|Apple
Che cosa contiene di solito un codice QR?|Un indirizzo o un testo|Un file musicale|Un virus|Una batteria
Come si chiama l’assistente vocale di Amazon?|Alexa|Siri|Cortana|Bixby
Come si chiama l’assistente vocale di Apple?|Siri|Alexa|Cortana|Bixby
`)

export const CULTURE = all
