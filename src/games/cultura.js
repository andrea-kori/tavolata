import { SUBJECTS, CULTURE } from '../data/culture.js'
import { buzzerGame } from './buzzer.js'

export default buzzerGame({
  id: 'cultura', name: 'Tuttologi', tag: 'Cultura generale in 10 argomenti', color: 'pink',
  questions: CULTURE, topics: SUBJECTS, voice: false, showChoices: true,
  intro: 'Domande di cultura generale, sempre con quattro risposte possibili. Scegli tu uno o più argomenti.',
})
