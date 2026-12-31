// Lettura del QR della stanza con la fotocamera, senza uscire dall'app.
import { ICON } from './art.js'

/** Dal testo di un QR prende solo il codice stanza: nessun indirizzo viene mai aperto. */
export function codeFrom(text) {
  const m = /(?:^|#)([A-Za-z]{5})$/.exec(String(text).trim())
  return m ? m[1].toUpperCase() : null
}
/** Apre la fotocamera e restituisce il codice, null se si chiude. */
export async function scanCode() {
  const d = document.getElementById('scan')
  if (d.open) return null
  d.innerHTML = `<form method="dialog"><h2>Inquadra il QR della stanza</h2><div class="mirino"><video playsinline muted></video><i></i></div><p role="status">Apro la fotocamera…</p><button class="btn">Chiudi</button></form>`
  const video = d.querySelector('video'), say = d.querySelector('p')
  let open = true, stream = null, found = null
  d.showModal()
  const closed = new Promise((ok) => d.addEventListener('close', () => { open = false; stream?.getTracks().forEach((t) => t.stop()); ok(found) }, { once: true }))
  const hide = () => { if (document.hidden && d.open) d.close() }
  document.addEventListener('visibilitychange', hide)
  closed.then(() => document.removeEventListener('visibilitychange', hide));
  (async () => {
    try {
      // Prima il lettore, poi la fotocamera: se il lettore non si carica, la fotocamera non resta accesa.
      const { default: jsQR } = await import('jsqr')
      if (!open) return
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } }, audio: false })
      stream = s
      if (!open) return s.getTracks().forEach((t) => t.stop())
      video.srcObject = s
      await video.play()
      say.textContent = 'Tieni il QR dentro il riquadro'
      const canvas = document.createElement('canvas'), g = canvas.getContext('2d', { willReadFrequently: true })
      while (open) {
        await new Promise((ok) => setTimeout(ok, 140))
        if (!open || !video.videoWidth) continue
        const k = Math.min(1, 640 / Math.max(video.videoWidth, video.videoHeight))
        canvas.width = Math.round(video.videoWidth * k); canvas.height = Math.round(video.videoHeight * k)
        g.drawImage(video, 0, 0, canvas.width, canvas.height)
        const qr = jsQR(g.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height, { inversionAttempts: 'dontInvert' })
        if (!qr?.data) continue
        found = codeFrom(qr.data)
        if (found) { navigator.vibrate?.(60); d.close() } else say.textContent = 'Questo QR non è di una stanza di Tavolata'
      }
    } catch (e) {
      if (!open) return
      d.querySelector('.mirino').innerHTML = `<b>${ICON.people}</b>`
      say.textContent = e?.name === 'NotAllowedError' ? 'Non hai dato il permesso di usare la fotocamera. Puoi scrivere il codice di 5 lettere, oppure consentirla dalle impostazioni del telefono.' : 'Non riesco ad aprire la fotocamera. Scrivi il codice di 5 lettere.'
    }
  })()
  return closed
}
