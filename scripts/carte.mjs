// Ritaglia le quattro scansioni di Wikimedia Commons in un'unica immagine 10 × 4: node scripts/carte.mjs <cartella>
import sharp from 'sharp'

const W = 300, H = 490
const rows = ['denari', 'coppe', 'spade', 'bastoni']
// Bordi delle carte in millesimi del foglio: [sinistra, destra, alto, basso]
const cols = [[2, 240], [246, 490], [496, 741], [746, 990]]
const cells = [...cols.map((c) => [...c, 2, 324]), ...cols.map((c) => [...c, 332, 659]), [245, 487, 664, 990], [495, 738, 664, 990]]
const parts = []
for (const [r, name] of rows.entries()) {
  const file = `${process.argv[2]}/${name}.jpg`
  const { width, height } = await sharp(file).metadata()
  for (const [c, [x0, x1, y0, y1]] of cells.entries()) {
    const inset = 5
    const box = { left: Math.round(((x0 + inset) * width) / 1000), top: Math.round(((y0 + inset) * height) / 1000) }
    box.width = Math.round(((x1 - inset) * width) / 1000) - box.left
    box.height = Math.round(((y1 - inset) * height) / 1000) - box.top
    const input = await sharp(file).extract(box).resize(W, H, { fit: 'fill', kernel: 'lanczos3' }).linear(1.05, -5).sharpen({ sigma: 1 }).toBuffer()
    parts.push({ input, left: c * W, top: r * H })
  }
}
// Copre la piega della scansione sul tre di bastoni.
parts.push({ input: { create: { width: 130, height: 42, channels: 3, background: '#fefefc' } }, left: 688, top: 1472 })
const info = await sharp({ create: { width: W * 10, height: H * 4, channels: 3, background: '#fff' } }).composite(parts).webp({ quality: 80 }).toFile('src/assets/siciliane.webp')
console.log(info.width, info.height, Math.round(info.size / 1024) + ' KB')
