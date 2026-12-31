const groups = {
  'Cibo': ['Pizza', 'Gelato', 'Arancino', 'Lasagne', 'Sushi', 'Tiramisù', 'Popcorn', 'Cannolo', 'Carbonara', 'Anguria', 'Cioccolato', 'Pesto', 'Uovo', 'Panettone'],
  'Luoghi': ['Spiaggia', 'Aeroporto', 'Ospedale', 'Cinema', 'Discoteca', 'Biblioteca', 'Palestra', 'Cimitero', 'Supermercato', 'Vulcano', 'Castello', 'Zoo', 'Stadio', 'Chiesa'],
  'Oggetti': ['Ombrello', 'Specchio', 'Forbici', 'Orologio', 'Cuscino', 'Chitarra', 'Valigia', 'Candela', 'Telecomando', 'Bicicletta', 'Occhiali', 'Lavatrice', 'Chiave', 'Scala'],
  'Animali': ['Pinguino', 'Elefante', 'Zanzara', 'Squalo', 'Gatto', 'Pipistrello', 'Cammello', 'Polpo', 'Gallina', 'Serpente', 'Panda', 'Tartaruga', 'Cavallo', 'Ape'],
  'Mestieri': ['Dentista', 'Pompiere', 'Cuoco', 'Idraulico', 'Astronauta', 'Parrucchiere', 'Giudice', 'Mago', 'Pilota', 'Contadino', 'Cameriere', 'Attore', 'Detective', 'Pescatore'],
  'Eventi e feste': ['Matrimonio', 'Natale', 'Carnevale', 'Compleanno', 'Capodanno', 'Laurea', 'Concerto', 'Pasqua', 'Ferragosto', 'Terremoto', 'Eclissi', 'Trasloco'],
  'Sport e giochi': ['Calcio', 'Nuoto', 'Scacchi', 'Tennis', 'Sci', 'Pugilato', 'Poker', 'Nascondino', 'Bowling', 'Surf', 'Tombola', 'Karate'],
}
export const WORDS = Object.entries(groups).flatMap(([cat, list]) => list.map((w) => [cat, w]))
