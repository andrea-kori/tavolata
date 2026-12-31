# Tavolata

Sito installabile (PWA) che usa i telefoni come dadi e carte per giocare allo stesso tavolo.
Giochi: Perudo, Quaquaraquà, L'impostore, Chi sono?, La roulette, Forza 4, Tris, Scopa (anche catanese), Briscola, Parole vietate, Mimo, Colpo di genio (logica) e Tuttologi (cultura generale).

## Comandi

- `npm run dev`: avvio in sviluppo, visibile anche dai telefoni sullo stesso wifi
- `npm test`: prove della logica dei giochi
- `npm run build`: crea il sito in `dist/`

## Pubblicazione

`dist/` è un sito statico: basta caricarlo su un hosting con HTTPS (GitHub Pages, Netlify, Cloudflare Pages). I percorsi sono relativi, quindi funziona anche in una sottocartella. HTTPS serve per installarlo e per tenere lo schermo acceso.

Per un'app Android fatta con Capacitor, impostare `VITE_PUBLIC_URL` con l'indirizzo pubblico del sito prima della build: il codice QR deve puntare lì.

## Come si collegano i telefoni

Il telefono dell'amministratore tiene la partita. Il servizio gratuito PeerJS serve a far trovare i telefoni tra loro, quindi per entrare in una stanza serve internet. Poi le mosse viaggiano direttamente tra i telefoni (WebRTC). Se il collegamento diretto non riesce, PeerJS può passare i dati da un suo relay.

## Struttura

- `src/room.js`: stanza, permessi e cosa può vedere ogni giocatore
- `src/net.js`: collegamento e riconnessione
- `src/games/`: un file per gioco, con regole, logica e schermata
- `src/data/`: domande, parole, personaggi e carte della roulette

## Carte siciliane

`src/assets/siciliane.webp` è ricavata dalle scansioni «Carte da gioco siciliane» (denari, coppe, spade, bastoni) di [Matsoftware su Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Sicily_deck), ritagliate e affiancate con `scripts/carte.mjs`. L'immagine resta sotto licenza [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/deed.it).
