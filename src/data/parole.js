// Parole vietate. Ogni riga: parola da indovinare|cinque parole che non si possono dire
export const WORDS = `
Pizza|Margherita|Forno|Napoli|Mozzarella|Pomodoro
Gelato|Cono|Freddo|Estate|Gusto|Coppetta
Caffè|Tazzina|Espresso|Bar|Mattina|Moka
Lasagne|Forno|Ragù|Besciamella|Strati|Pasta
Carbonara|Uova|Guanciale|Pecorino|Roma|Spaghetti
Arancino|Riso|Sicilia|Fritto|Ragù|Palla
Cannolo|Ricotta|Sicilia|Dolce|Cialda|Pistacchio
Tiramisù|Mascarpone|Caffè|Savoiardi|Dolce|Cacao
Panettone|Natale|Milano|Canditi|Uvetta|Pandoro
Uovo|Gallina|Tuorlo|Guscio|Frittata|Pasqua
Formaggio|Latte|Topo|Buchi|Stagionato|Grattugiare
Cioccolato|Cacao|Fondente|Latte|Tavoletta|Dolce
Nutella|Nocciole|Spalmare|Barattolo|Cioccolato|Pane
Popcorn|Mais|Cinema|Scoppiare|Film|Sale
Sushi|Giappone|Pesce|Riso|Crudo|Bacchette
Hamburger|Panino|McDonald's|Carne|Patatine|Ketchup
Patatine|Fritte|Sacchetto|Ketchup|Patate|Croccanti
Cipolla|Piangere|Tagliare|Strati|Tropea|Soffritto
Aglio|Vampiri|Spicchio|Alito|Olio|Peperoncino
Peperoncino|Piccante|Calabria|Rosso|Bruciare|Spaghetti
Anguria|Estate|Rossa|Semi|Verde|Fetta
Banana|Scimmia|Gialla|Buccia|Frutto|Scivolare
Limone|Aspro|Giallo|Agrume|Spremere|Limoncello
Ananas|Pizza|Tropicale|Frutto|Hawaii|Fette
Miele|Ape|Dolce|Orso|Alveare|Barattolo
Birra|Bionda|Schiuma|Boccale|Luppolo|Alcol
Vino|Uva|Rosso|Bottiglia|Cantina|Bicchiere
Champagne|Brindisi|Bollicine|Francia|Tappo|Festa
Spritz|Aperitivo|Aperol|Arancione|Prosecco|Bicchiere
Mojito|Menta|Rum|Cuba|Lime|Cocktail
Acqua|Bere|Bottiglia|Mare|Liquido|Sete
Tè|Bustina|Inglese|Tazza|Infuso|Limone
Coca-Cola|Bibita|Gas|Lattina|Pepsi|Rossa
Colazione|Mattina|Cornetto|Cappuccino|Pasto|Sveglia
Grigliata|Carne|Brace|Pasquetta|Salsiccia|Carbone
Dieta|Dimagrire|Mangiare|Peso|Insalata|Nutrizionista
Ristorante|Cameriere|Mangiare|Menù|Tavolo|Conto
Cameriere|Ristorante|Tavolo|Ordinare|Vassoio|Mancia
Cuoco|Cucina|Ristorante|Cappello|Piatti|Ricetta
Forchetta|Coltello|Cucchiaio|Mangiare|Punte|Posata
Frigorifero|Freddo|Cucina|Cibo|Elettrodomestico|Congelatore
Lavastoviglie|Piatti|Sporchi|Cucina|Elettrodomestico|Detersivo
Lavatrice|Panni|Centrifuga|Sporchi|Bucato|Detersivo
Microonde|Scaldare|Forno|Cucina|Veloce|Minuti
Aspirapolvere|Briciole|Pulire|Tappeto|Rumore|Casa
Ferro da stiro|Camicia|Pieghe|Caldo|Asse|Vapore
Televisione|Schermo|Telecomando|Guardare|Canale|Programma
Telecomando|Televisione|Canale|Pulsanti|Pile|Divano
Divano|Sedersi|Salotto|Televisione|Cuscini|Comodo
Letto|Dormire|Materasso|Cuscino|Camera|Notte
Cuscino|Testa|Letto|Piume|Dormire|Morbido
Specchio|Riflesso|Guardarsi|Vetro|Biancaneve|Bagno
Doccia|Bagno|Acqua|Lavarsi|Vasca|Sapone
Spazzolino|Denti|Dentifricio|Bagno|Setole|Pulire
Carta igienica|Bagno|Rotolo|Pulirsi|Strappi|Water
Ascensore|Salire|Palazzo|Piani|Scale|Pulsante
Scala|Gradini|Salire|Pioli|Scendere|Piano
Chiave|Porta|Serratura|Aprire|Casa|Mazzo
Finestra|Vetro|Aprire|Casa|Guardare|Tenda
Ombrello|Pioggia|Bagnarsi|Aprire|Manico|Riparo
Candela|Fuoco|Cera|Compleanno|Luce|Stoppino
Orologio|Ora|Polso|Lancette|Tempo|Sveglia
Sveglia|Mattina|Suonare|Dormire|Alzarsi|Ora
Occhiali|Vedere|Lenti|Naso|Sole|Miope
Zaino|Scuola|Spalle|Libri|Borsa|Montagna
Valigia|Viaggio|Vestiti|Aeroporto|Ruote|Partire
Portafoglio|Soldi|Tasca|Documenti|Carte|Pelle
Anello|Dito|Matrimonio|Sposarsi|Gioiello|Oro
Collana|Collo|Gioiello|Perle|Oro|Donna
Cravatta|Collo|Nodo|Uomo|Camicia|Elegante
Calzini|Piedi|Scarpe|Paio|Lavatrice|Bucati
Tacchi|Scarpe|Alte|Donna|Camminare|Spillo
Costume|Mare|Spiaggia|Bikini|Nuotare|Carnevale
Pigiama|Dormire|Notte|Letto|Vestito|Casa
Jeans|Pantaloni|Blu|Denim|Tasche|Levi's
Cappello|Testa|Sole|Indossare|Berretto|Visiera
Tatuaggio|Pelle|Inchiostro|Ago|Disegno|Permanente
Barba|Radere|Uomo|Baffi|Viso|Peli
Parrucchiere|Capelli|Taglio|Forbici|Piega|Salone
Rossetto|Labbra|Trucco|Rosso|Bacio|Donna
Profumo|Odore|Spruzzare|Boccetta|Buono|Naso
Cellulare|Chiamare|Telefono|Schermo|Messaggi|Tasca
Selfie|Foto|Cellulare|Autoscatto|Braccio|Instagram
WhatsApp|Messaggi|Gruppo|Spunte|Cellulare|Verde
Instagram|Foto|Storie|Follower|Social|Like
Password|Segreta|Accesso|Computer|Codice|Dimenticare
Wi-Fi|Internet|Rete|Connessione|Senza fili|Router
Computer|Tastiera|Schermo|Mouse|Internet|Portatile
Tastiera|Pulsanti|Scrivere|Computer|Lettere|Pianoforte
Stampante|Foglio|Inchiostro|Computer|Carta|Cartuccia
Robot|Macchina|Metallo|Umano|Futuro|Automatico
Drone|Volare|Telecamera|Eliche|Telecomandato|Alto
Videogioco|PlayStation|Console|Giocare|Joystick|Livello
Email|Posta|Inviare|Computer|Chiocciola|Indirizzo
Batteria|Carica|Cellulare|Energia|Tamburi|Pila
Fotografia|Scattare|Immagine|Macchina|Ricordo|Album
Cinema|Film|Schermo|Popcorn|Sala|Biglietto
Teatro|Attori|Palco|Sipario|Spettacolo|Commedia
Concerto|Musica|Palco|Cantante|Biglietto|Dal vivo
Karaoke|Cantare|Microfono|Testo|Canzone|Base
Discoteca|Ballare|Musica|DJ|Notte|Locale
Chitarra|Corde|Suonare|Strumento|Plettro|Musica
Pianoforte|Tasti|Bianchi|Suonare|Strumento|Coda
Violino|Archetto|Corde|Strumento|Spalla|Orchestra
Sanremo|Festival|Canzone|Fiori|Ariston|Cantanti
Libro|Leggere|Pagine|Autore|Copertina|Storia
Giornale|Notizie|Leggere|Carta|Edicola|Articolo
Fumetto|Disegni|Topolino|Nuvolette|Leggere|Supereroi
Topolino|Disney|Minnie|Orecchie|Pippo|Fumetto
Pinocchio|Naso|Bugie|Geppetto|Burattino|Legno
Biancaneve|Nani|Mela|Strega|Specchio|Principessa
Cenerentola|Scarpetta|Mezzanotte|Zucca|Principe|Sorellastre
Cappuccetto Rosso|Lupo|Nonna|Bosco|Cestino|Cacciatore
Peter Pan|Volare|Isola|Trilli|Uncino|Crescere
La Bella e la Bestia|Rosa|Castello|Disney|Belle|Mostro
Il Re Leone|Simba|Savana|Disney|Mufasa|Scar
Shrek|Orco|Verde|Asino|Palude|Fiona
Harry Potter|Mago|Hogwarts|Cicatrice|Bacchetta|Occhiali
Batman|Pipistrello|Robin|Joker|Gotham|Supereroe
Superman|Volare|Mantello|Kryptonite|Supereroe|Clark Kent
Spider-Man|Ragno|Ragnatela|Peter Parker|Supereroe|Rosso
Titanic|Nave|Iceberg|DiCaprio|Affondare|Film
Il Padrino|Mafia|Film|Corleone|Marlon Brando|Sicilia
Rocky|Pugile|Stallone|Film|Adriana|Ring
James Bond|007|Agente|Spia|Segreto|Martini
Sherlock Holmes|Investigatore|Watson|Londra|Lente|Pipa
Dracula|Vampiro|Sangue|Transilvania|Canini|Conte
Zorro|Spada|Maschera|Zeta|Cavallo|Nero
Robin Hood|Rubare|Ricchi|Poveri|Arco|Foresta
Babbo Natale|Regali|Renne|Barba|Slitta|Camino
Befana|Scopa|Calza|Epifania|Carbone|Vecchia
Natale|Albero|Regali|Dicembre|Presepe|Gesù
Pasqua|Uovo|Colomba|Cioccolato|Coniglio|Gesù
Capodanno|Mezzanotte|Brindisi|Botti|Dicembre|Conto alla rovescia
Carnevale|Maschera|Coriandoli|Costume|Venezia|Scherzo
Halloween|Zucca|Dolcetto|Ottobre|Mostri|Scherzetto
Ferragosto|Grigliata|Vacanza|Mare|Quindici|Caldo
Compleanno|Torta|Anni|Candeline|Auguri|Festa
Matrimonio|Sposi|Chiesa|Anello|Abito|Bomboniera
Addio al celibato|Sposo|Amici|Festa|Matrimonio|Ultima notte
Divorzio|Separarsi|Matrimonio|Avvocato|Moglie|Coppia
Suocera|Moglie|Madre|Marito|Nuora|Parente
Nonna|Mamma|Anziana|Nipote|Cucina|Nonno
Gemelli|Uguali|Fratelli|Due|Parto|Camicia
Neonato|Bambino|Piangere|Pannolino|Nascere|Culla
Pannolino|Neonato|Cacca|Cambiare|Pampers|Bagnato
Babysitter|Bambini|Genitori|Badare|Sera|Pagare
Gravidanza|Pancia|Mesi|Bambino|Incinta|Parto
Bacio|Labbra|Bocca|Amore|Guancia|Lingua
Amore|Cuore|Innamorarsi|Coppia|Bacio|Sentimento
San Valentino|Febbraio|Innamorati|Cioccolatini|Rose|Cupido
Gelosia|Fidanzato|Tradire|Coppia|Otello|Invidia
Tradimento|Corna|Amante|Coppia|Infedele|Scoprire
Appuntamento|Uscire|Cena|Primo|Coppia|Incontro
Ex|Fidanzato|Lasciarsi|Prima|Passato|Relazione
Scuola|Studenti|Banco|Professore|Campanella|Imparare
Professore|Scuola|Insegnare|Cattedra|Voto|Studenti
Esame|Studiare|Università|Voto|Promosso|Ansia
Maturità|Esame|Scuola|Diploma|Luglio|Notte
Laurea|Università|Tesi|Corona|Alloro|Dottore
Interrogazione|Scuola|Professore|Lavagna|Studiare|Voto
Compiti|Casa|Scuola|Studenti|Esercizi|Pomeriggio
Lavagna|Gesso|Scrivere|Scuola|Classe|Nera
Matita|Scrivere|Gomma|Temperino|Disegnare|Punta
Matematica|Numeri|Calcolo|Scuola|Operazioni|Equazione
Dizionario|Parole|Significato|Libro|Alfabetico|Tradurre
Biblioteca|Libri|Silenzio|Prestito|Leggere|Scaffali
Medico|Ospedale|Malato|Ricetta|Camice|Paziente
Dentista|Molare|Trapano|Bocca|Carie|Dolore
Ospedale|Medico|Malati|Infermiere|Ambulanza|Letto
Ambulanza|Sirena|Ospedale|Emergenza|Barella|Incidente
Infermiere|Ospedale|Medico|Iniezione|Paziente|Reparto
Febbre|Termometro|Temperatura|Malato|Caldo|Influenza
Raffreddore|Naso|Fazzoletto|Starnuto|Influenza|Tosse
Vaccino|Iniezione|Malattia|Braccio|Virus|Siringa
Cerotto|Ferita|Taglio|Sangue|Pelle|Attaccare
Stampelle|Gamba|Rotta|Gesso|Camminare|Appoggiarsi
Farmacia|Medicine|Croce|Verde|Ricetta|Aspirina
Psicologo|Problemi|Lettino|Parlare|Mente|Seduta
Veterinario|Animali|Medico|Cane|Gatto|Curare
Poliziotto|Ladro|Divisa|Arrestare|Pistola|Manette
Carabiniere|Barzellette|Divisa|Caserma|Arma|Polizia
Pompiere|Fuoco|Incendio|Camion|Rosso|Idrante
Ladro|Rubare|Polizia|Banca|Furto|Notte
Prigione|Carcere|Sbarre|Detenuti|Reato|Cella
Avvocato|Tribunale|Difendere|Legge|Causa|Giudice
Giudice|Tribunale|Sentenza|Martello|Legge|Condannare
Idraulico|Tubo|Acqua|Perdita|Super Mario|Lavandino
Elettricista|Corrente|Fili|Luce|Lampadina|Presa
Muratore|Mattoni|Casa|Cemento|Cantiere|Costruire
Postino|Lettere|Pacchi|Cassetta|Consegnare|Bicicletta
Tassista|Auto|Guidare|Cliente|Bianca|Passaggio
Pilota|Aereo|Guidare|Formula 1|Cabina|Volare
Astronauta|Spazio|Luna|Razzo|Tuta|Casco
Contadino|Terra|Campi|Trattore|Coltivare|Animali
Pescatore|Pesce|Canna|Amo|Barca|Mare
Fioraio|Rose|Negozio|Mazzo|Piante|Vendere
Barista|Caffè|Bancone|Cocktail|Servire|Locale
Modella|Sfilata|Passerella|Magra|Moda|Bella
Prete|Chiesa|Messa|Vescovo|Confessare|Tonaca
Papa|Roma|Vaticano|Bianco|Chiesa|Conclave
Suora|Convento|Velo|Chiesa|Preghiera|Donna
Mago|Coniglio|Cappello|Trucco|Bacchetta|Carte
Clown|Naso|Circo|Ridere|Rosso|Parrucca
Influencer|Instagram|Follower|Social|Pubblicità|Ferragni
Influenza|Febbre|Malattia|Letto|Inverno|Virus
Sciopero|Lavoratori|Treni|Protesta|Venerdì|Sindacato
Stipendio|Lavoro|Soldi|Mese|Busta paga|Guadagnare
Pensione|Anziano|Lavoro|Smettere|INPS|Età
Ufficio|Lavoro|Scrivania|Colleghi|Capo|Computer
Capo|Ufficio|Comandare|Lavoro|Dipendenti|Direttore
Riunione|Ufficio|Colleghi|Lavoro|Noiosa|Zoom
Tasse|Pagare|Soldi|Stato|Evasione|Dichiarazione
Banca|Soldi|Conto|Rapina|Prestito|Cassaforte
Bancomat|Soldi|Prelevare|Carta|Codice|Banca
Lotteria|Biglietto|Vincere|Numeri|Fortuna|Milioni
Tombola|Numeri|Natale|Cartella|Cinquina|Ambo
Scommessa|Soldi|Vincere|Puntare|Partita|Rischio
Poker|Carte|Bluff|Fiches|Scala|Texas
Scacchi|Re|Pedone|Regina|Alfiere|Matto
Monopoly|Case|Soldi|Prigione|Parco della Vittoria|Dadi
Nascondino|Cercare|Contare|Bambini|Tana|Trovare
Altalena|Parco|Dondolare|Bambini|Spingere|Catene
Aquilone|Vento|Volare|Filo|Bambini|Cielo
Palloncino|Gonfiare|Elio|Scoppiare|Festa|Aria
Bambola|Bambina|Barbie|Giocare|Vestiti|Giocattolo
Lego|Mattoncini|Costruire|Danimarca|Incastrare|Giocattolo
Puzzle|Pezzi|Incastrare|Immagine|Tavolo|Comporre
Calcio|Pallone|Porta|Gol|Undici|Squadra
Rigore|Undici metri|Portiere|Tirare|Fallo|Area
Portiere|Calcio|Porta|Guanti|Parare|Palazzo
Arbitro|Fischietto|Cartellino|Partita|Fallo|Fuorigioco
Fuorigioco|Calcio|Linea|Difensore|Arbitro|Attaccante
Maradona|Napoli|Calciatore|Argentina|Mano|Dieci
Totti|Roma|Capitano|Calciatore|Ilary|Dieci
Juventus|Torino|Bianconeri|Calcio|Scudetto|Zebra
Pallavolo|Rete|Schiacciata|Mani|Squadra|Sei
Pallacanestro|Basket|Schiacciata|Alti|NBA|Palleggiare
Tennis|Racchetta|Pallina|Sinner|Rete|Campo
Ciclismo|Bicicletta|Giro d'Italia|Pedalare|Pantani|Maglia rosa
Nuoto|Piscina|Acqua|Cuffia|Stile libero|Vasca
Sci|Neve|Montagna|Pista|Inverno|Discesa
Boxe|Pugni|Ring|Guantoni|Tyson|Combattere
Formula 1|Ferrari|Macchine|Corsa|Pilota|Pista
Ferrari|Rossa|Macchina|Cavallino|Maranello|Veloce
Valentino Rossi|Moto|46|Tavullia|Pilota|Dottore
Maratona|Correre|Chilometri|New York|Gara|Atene
Palestra|Pesi|Muscoli|Allenarsi|Tapis roulant|Personal trainer
Yoga|Posizione|Tappetino|Meditare|Respirare|India
Olimpiadi|Medaglia|Cinque cerchi|Quattro anni|Sport|Oro
Medaglia|Oro|Vincere|Podio|Olimpiadi|Collo
Surf|Onda|Tavola|Mare|California|Equilibrio
Paracadute|Aereo|Lanciarsi|Cadere|Aprire|Cielo
Campeggio|Tenda|Natura|Sacco a pelo|Dormire|Vacanza
Vacanza|Mare|Viaggio|Riposo|Estate|Lavoro
Spiaggia|Mare|Sabbia|Ombrellone|Sole|Estate
Ombrellone|Spiaggia|Sole|Ombra|Mare|Lettino
Sabbia|Spiaggia|Deserto|Mare|Castello|Granelli
Abbronzatura|Sole|Pelle|Crema|Scura|Estate
Bagnino|Spiaggia|Salvare|Nuotare|Annegare|Baywatch
Isola|Mare|Terra|Circondata|Famosi|Deserta
Montagna|Alta|Neve|Cima|Scalare|Alpi
Vulcano|Lava|Etna|Eruzione|Vesuvio|Cratere
Terremoto|Tremare|Terra|Scossa|Richter|Case
Deserto|Sabbia|Cammello|Caldo|Sahara|Acqua
Giungla|Foresta|Tarzan|Animali|Alberi|Tropicale
Bosco|Alberi|Funghi|Lupo|Foresta|Verde
Fiume|Acqua|Tevere|Scorrere|Ponte|Letto
Lago|Acqua|Garda|Dolce|Como|Barca
Cascata|Acqua|Niagara|Cadere|Fiume|Roccia
Ponte|Fiume|Attraversare|Messina|Collegare|Dentista
Arcobaleno|Colori|Pioggia|Sole|Sette|Cielo
Fulmine|Temporale|Tuono|Elettricità|Cielo|Lampo
Neve|Bianca|Freddo|Inverno|Pupazzo|Fiocchi
Pupazzo di neve|Carota|Inverno|Freddo|Bambini|Bianco
Nebbia|Vedere|Pianura Padana|Milano|Guidare|Fitta
Vento|Soffiare|Aria|Forte|Capelli|Vela
Sole|Caldo|Giallo|Stella|Estate|Giorno
Luna|Notte|Piena|Cielo|Astronauta|Satellite
Stella|Cielo|Notte|Cadente|Brillare|Desiderio
Alieno|Extraterrestre|Marte|Spazio|Verde|UFO
Fantasma|Spirito|Lenzuolo|Paura|Castello|Morto
Zombie|Morti|Mangiare|Cervello|Camminare|Film
Sirena|Coda|Mare|Ariel|Pesce|Ambulanza
Unicorno|Cavallo|Magico|Arcobaleno|Fantastico|Bianco
Drago|Fuoco|Ali|Sputare|Cavaliere|Rettile
Cane|Abbaiare|Animale|Guinzaglio|Cucciolo|Migliore amico
Gatto|Miagolare|Topo|Fusa|Croccantini|Lettiera
Leone|Re|Savana|Criniera|Ruggire|Foresta
Elefante|Proboscide|Grande|Zanne|Dumbo|Memoria
Giraffa|Collo|Lungo|Alta|Savana|Macchie
Scimmia|Banana|Alberi|Uomo|Gorilla|Zoo
Pinguino|Polo Sud|Bianco|Ghiaccio|Uccello|Freddo
Squalo|Pinna|Mare|Denti|Film|Attaccare
Delfino|Mare|Intelligente|Saltare|Mammifero|Flipper
Polpo|Tentacoli|Otto|Mare|Ventose|Inchiostro
Medusa|Mare|Bruciare|Pizzicare|Pipì|Trasparente
Coccodrillo|Denti|Fiume|Rettile|Borsa|Lacoste
Serpente|Strisciare|Veleno|Lingua|Mordere|Pelle
Tartaruga|Lenta|Guscio|Ninja|Lattuga|Rettile
Canguro|Saltare|Australia|Marsupio|Tasca|Pugni
Maiale|Rosa|Prosciutto|Fango|Sporco|Porchetta
Mucca|Latte|Muggire|Prato|Macchie|Toro
Pecora|Lana|Gregge|Belare|Contare|Pastore
Cavallo|Galoppo|Sella|Fantino|Correre|Criniera
Asino|Orecchie|Ragliare|Testardo|Mulo|Ignorante
Gallo|Mattina|Cantare|Pollaio|Cresta|Gallina
Piccione|Piazza|Uccello|Cacca|Viaggiatore|Venezia
Pappagallo|Parlare|Ripetere|Colorato|Uccello|Pirata
Pipistrello|Notte|Volare|Batman|Testa in giù|Grotta
Farfalla|Ali|Bruco|Volare|Colorata|Stomaco
Zanzara|Pungere|Sangue|Estate|Insetto|Prurito
Mosca|Insetto|Russia|Volare|Ronzare|Fastidiosa
Ape|Miele|Pungere|Fiori|Alveare|Regina
Ragno|Ragnatela|Otto|Zampe|Insetto|Paura
Formica|Piccola|Insetto|Briciole|Fila|Cicala
Lumaca|Lenta|Guscio|Bava|Chiocciola|Pioggia
Dinosauro|Estinto|Jurassic Park|Preistoria|Rettile|T-Rex
Rosa|Fiore|Spine|Rossa|Petali|Colore
Girasole|Fiore|Giallo|Van Gogh|Semi|Alto
Cactus|Spine|Deserto|Pianta|Acqua|Pungere
Fungo|Bosco|Velenoso|Porcino|Cappella|Super Mario
Trifoglio|Quattro foglie|Fortuna|Irlanda|Verde|Erba
Macchina|Guidare|Ruote|Volante|Motore|Strada
Motorino|Casco|Ruote|Vespa|Guidare|Benzina
Bicicletta|Pedali|Ruote|Sella|Catena|Manubrio
Autobus|Fermata|Biglietto|Autista|Mezzi|Città
Treno|Binario|Stazione|Vagone|Trenitalia|Biglietto
Metropolitana|Sottoterra|Treno|Città|Fermata|Linea
Aereo|Volare|Ali|Pilota|Aeroporto|Hostess
Aeroporto|Aereo|Volo|Valigia|Gate|Partire
Elicottero|Volare|Pale|Eliche|Pilota|Aereo
Nave|Mare|Crociera|Porto|Capitano|Barca
Crociera|Nave|Mare|Vacanza|Costa|Piscina
Semaforo|Rosso|Verde|Incrocio|Fermarsi|Giallo
Rotonda|Girare|Strada|Precedenza|Incrocio|Auto
Autostrada|Casello|Macchina|Pedaggio|Autogrill|Veloce
Autogrill|Autostrada|Sosta|Camogli|Bagno|Panino
Casello|Autostrada|Pagare|Sbarra|Telepass|Biglietto
Parcheggio|Macchina|Posto|Strisce|Blu|Multa
Multa|Vigile|Parcheggio|Pagare|Velocità|Autovelox
Patente|Guidare|Esame|Macchina|Punti|Documento
Navigatore|Strada|Mappa|Macchina|Google|Voce
Benzina|Macchina|Distributore|Pieno|Diesel|Prezzo
Cintura|Sicurezza|Pantaloni|Macchina|Allacciare|Nera
Mappa|Tesoro|Strada|Cartina|Orientarsi|Geografia
Bussola|Nord|Ago|Orientarsi|Direzione|Magnetica
Roma|Colosseo|Capitale|Lupa|Papa|Lazio
Colosseo|Roma|Gladiatori|Anfiteatro|Leoni|Romani
Venezia|Gondola|Canali|Acqua|Ponte|Carnevale
Gondola|Venezia|Remo|Canale|Barca|Innamorati
Torre di Pisa|Pendente|Storta|Toscana|Cadere|Miracoli
Napoli|Pizza|Vesuvio|Maradona|Campania|Città
Milano|Duomo|Moda|Lombardia|Navigli|Città
Sicilia|Isola|Palermo|Etna|Catania|Sud
Parigi|Francia|Torre Eiffel|Capitale|Louvre|Innamorati
Torre Eiffel|Parigi|Ferro|Alta|Francia|Monumento
Londra|Inghilterra|Big Ben|Capitale|Regina|Tamigi
New York|Statua della Libertà|America|Manhattan|Grattacieli|Mela
Egitto|Piramidi|Faraone|Nilo|Cairo|Mummia
Piramide|Egitto|Faraone|Triangolo|Tomba|Cheope
Mummia|Egitto|Bende|Faraone|Sarcofago|Morto
Giappone|Tokyo|Sushi|Samurai|Sol levante|Manga
Cina|Muraglia|Pechino|Riso|Asia|Drago
Australia|Canguro|Sydney|Koala|Oceania|Isola
Leonardo da Vinci|Gioconda|Pittore|Genio|Cenacolo|Inventore
Gioconda|Leonardo|Quadro|Sorriso|Louvre|Monna Lisa
Cristoforo Colombo|America|Caravelle|1492|Indie|Scoprire
Napoleone|Imperatore|Francia|Waterloo|Basso|Elba
Giulio Cesare|Roma|Bruto|Idi di marzo|Imperatore|Pugnalate
Cleopatra|Egitto|Regina|Cesare|Naso|Antonio
Dante|Inferno|Beatrice|Poeta|Divina Commedia|Virgilio
Garibaldi|Mille|Eroe|Due mondi|Camicia|Unità
Einstein|Relatività|Scienziato|Genio|Capelli|Lingua
Romeo e Giulietta|Shakespeare|Verona|Balcone|Amore|Veleno
Gladiatore|Colosseo|Arena|Roma|Leoni|Russell Crowe
Pirata|Nave|Benda|Tesoro|Jack Sparrow|Uncino
Tesoro|Pirata|Forziere|Mappa|Cercare|Oro
Re|Corona|Regina|Trono|Castello|Regno
Corona|Re|Testa|Regina|Oro|Birra
Castello|Re|Medioevo|Torre|Principessa|Sabbia
Guerra|Soldati|Pace|Armi|Mondiale|Combattere
Bandiera|Tricolore|Stato|Sventolare|Asta|Colori
Mafia|Sicilia|Padrino|Pizzo|Boss|Cosa nostra
Presidente|Repubblica|Mattarella|Stato|Capo|Quirinale
Elezioni|Votare|Scheda|Urna|Politici|Partito
Bugia|Verità|Pinocchio|Mentire|Falso|Naso
Segreto|Dire|Nessuno|Confidare|Agente|Nascondere
Scherzo|Ridere|Aprile|Pesce|Telefonico|Carnevale
Barzelletta|Ridere|Raccontare|Carabinieri|Battuta|Divertente
Pettegolezzo|Parlare|Dietro|Gossip|Spettegolare|Vicini
Sogno|Dormire|Notte|Incubo|Freud|Desiderio
Incubo|Sogno|Brutto|Dormire|Paura|Notte
Paura|Terrore|Buio|Coraggio|Horror|Spavento
Solletico|Ridere|Piedi|Toccare|Ascelle|Dita
Singhiozzo|Bere|Spavento|Respiro|Trattenere|Diaframma
Starnuto|Naso|Salute|Raffreddore|Etciù|Allergia
Sbadiglio|Sonno|Bocca|Noia|Contagioso|Stanco
Russare|Dormire|Rumore|Naso|Notte|Letto
Sbornia|Bere|Ubriaco|Alcol|Mal di testa|Mattina dopo
Rutto|Bocca|Aria|Birra|Maleducato|Stomaco
Puzza|Odore|Naso|Cattivo|Piedi|Profumo
Ritardo|Orario|Aspettare|Tardi|Treno|Puntuale
Fila|Aspettare|Coda|Posta|Turno|Persone
Vicino di casa|Pianerottolo|Condominio|Rumore|Abitare|Accanto
Condominio|Palazzo|Amministratore|Riunione|Vicini|Appartamento
Trasloco|Casa|Scatoloni|Mobili|Cambiare|Camion
Ikea|Mobili|Svezia|Montare|Istruzioni|Polpette
Supermercato|Carrello|Spesa|Cassa|Comprare|Scaffali
Saldi|Sconto|Negozio|Prezzo|Comprare|Gennaio
Amazon|Pacco|Ordinare|Internet|Bezos|Consegna
Regalo|Compleanno|Pacco|Natale|Scartare|Fiocco
Sorpresa|Uovo|Festa|Inaspettata|Kinder|Regalo
Spazzatura|Sacchetto|Cestino|Buttare|Differenziata|Rifiuti
Fuoco|Bruciare|Caldo|Fiamma|Accendere|Pompiere
Accendino|Sigaretta|Fuoco|Accendere|Fiamma|Gas
Sigaretta|Fumare|Tabacco|Accendino|Fumo|Pacchetto
Martello|Chiodo|Battere|Thor|Attrezzo|Falce
Forbici|Tagliare|Carta|Lame|Sasso|Parrucchiere
Colla|Attaccare|Appiccicosa|Stick|Vinavil|Carta
Magnete|Calamita|Ferro|Attrarre|Frigorifero|Polo
Ghiaccio|Freddo|Acqua|Cubetti|Congelatore|Scivolare
Piscina|Nuotare|Acqua|Cloro|Vasca|Tuffo
Tuffo|Acqua|Piscina|Trampolino|Saltare|Cagnotto
Circo|Tendone|Clown|Animali|Acrobati|Domatore
Zoo|Animali|Gabbie|Leone|Visitare|Giardino
Luna park|Giostre|Montagne russe|Zucchero filato|Ruota|Divertimento
Montagne russe|Luna park|Giostra|Veloce|Discesa|Gardaland
Scheletro|Ossa|Corpo|Morto|Teschio|Radiografia
Cuore|Battere|Amore|Sangue|Petto|Organo
Cervello|Testa|Pensare|Intelligente|Organo|Neuroni
Naso|Odore|Viso|Respirare|Pinocchio|Annusare
Ombelico|Pancia|Buco|Cordone|Jovanotti|Centro
Unghie|Dita|Smalto|Tagliare|Mani|Mangiarsi
Capelli|Testa|Biondi|Pettine|Tagliare|Calvo
Calvo|Capelli|Testa|Pelato|Parrucca|Lucida
Isola dei famosi|Naufraghi|Honduras|Reality|Fame|Spiaggia
Grande Fratello|Casa|Telecamere|Reality|Confessionale|Nomination
Uomini e Donne|Maria De Filippi|Tronista|Corteggiatrici|Canale 5|Programma
Chi vuol essere milionario|Gerry Scotti|Domande|Accendiamo|Quiz|Aiuto
`.trim().split('\n').map((x) => x.split('|'))
