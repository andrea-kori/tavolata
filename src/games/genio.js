import { KINDS, PUZZLES } from '../data/logic.js'
import { buzzerGame } from './buzzer.js'

export default buzzerGame({
  id: 'genio', name: 'Colpo di genio', tag: 'Logica, rompicapi e trabocchetti', color: 'violet',
  questions: PUZZLES, topics: KINDS, voice: true, showChoices: false,
  intro: 'Rompicapi, sequenze, indovinelli e domande a trabocchetto.',
})
