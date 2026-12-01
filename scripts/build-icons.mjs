// Builds the PNG/ICO icons in public/ from the SVGs in brand/. Run: yarn icons
import { readFile, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const brand = (name) => readFile(new URL(`../brand/${name}`, import.meta.url))
const out = (name) => new URL(`../public/${name}`, import.meta.url)

async function png(svgName, size) {
  return sharp(await brand(svgName), { density: 600 })
    .resize(size, size)
    .png()
    .toBuffer()
}

// favicon.ico = a small header + several PNG images (16, 32, 48)
function ico(images) {
  const header = Buffer.alloc(6 + images.length * 16)
  header.writeUInt16LE(0, 0) // reserved
  header.writeUInt16LE(1, 2) // type 1 = icon
  header.writeUInt16LE(images.length, 4)
  let offset = header.length
  images.forEach(({ size, data }, i) => {
    const e = 6 + i * 16
    header.writeUInt8(size, e) // width
    header.writeUInt8(size, e + 1) // height
    header.writeUInt16LE(1, e + 4) // color planes
    header.writeUInt16LE(32, e + 6) // bits per pixel
    header.writeUInt32LE(data.length, e + 8)
    header.writeUInt32LE(offset, e + 12)
    offset += data.length
  })
  return Buffer.concat([header, ...images.map((img) => img.data)])
}

const icoSizes = [16, 32, 48]
const icoImages = await Promise.all(
  icoSizes.map(async (size) => ({ size, data: await png('nimble-favicon-tile.svg', size) })),
)
await writeFile(out('favicon.ico'), ico(icoImages))
await writeFile(out('apple-touch-icon.png'), await png('nimble-app-icon.svg', 180))
await writeFile(out('icon-192.png'), await png('nimble-app-icon.svg', 192))
await writeFile(out('icon-512.png'), await png('nimble-app-icon.svg', 512))
await writeFile(out('icon-maskable-512.png'), await png('nimble-app-icon-maskable.svg', 512))
console.log('Icons written to public/')
