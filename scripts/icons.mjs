// Rigenera le icone PNG partendo da public/icons/icon.svg
import sharp from 'sharp'
const src = 'public/icons/icon.svg'
for (const [name, size] of [['icon-192', 192], ['icon-512', 512], ['maskable-512', 512], ['apple-180', 180]]) {
  await sharp(src, { density: 300 }).resize(size).png().toFile(`public/icons/${name}.png`)
}
