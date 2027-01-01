import { deflateSync } from 'node:zlib'
import { mkdirSync, writeFileSync } from 'node:fs'

const [outDir = 'public/icons'] = process.argv.slice(2)
mkdirSync(outDir, { recursive: true })

function crc32(buf) {
  let c
  const table = (crc32.table ??= Array.from({ length: 256 }, (_, n) => {
    c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    return c >>> 0
  }))
  let crc = 0xffffffff
  for (const b of buf) crc = table[(crc ^ b) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

function png(size, pixel) {
  const raw = Buffer.alloc((size * 4 + 1) * size)
  for (let y = 0; y < size; y++) {
    const row = y * (size * 4 + 1)
    raw[row] = 0
    for (let x = 0; x < size; x++) Buffer.from(pixel(x, y)).copy(raw, row + 1 + x * 4)
  }
  const chunk = (type, data) => {
    const len = Buffer.alloc(4)
    len.writeUInt32BE(data.length)
    const body = Buffer.concat([Buffer.from(type), data])
    const crc = Buffer.alloc(4)
    crc.writeUInt32BE(crc32(body))
    return Buffer.concat([len, body, crc])
  }
  const header = Buffer.alloc(13)
  header.writeUInt32BE(size, 0)
  header.writeUInt32BE(size, 4)
  header[8] = 8
  header[9] = 6
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

const inside = (x, y) => {
  const a = x * x + y * y - 1
  return a * a * a - x * x * y * y * y <= 0
}

function heart(size, maskable) {
  const bg = maskable ? [255, 233, 241] : [255, 92, 154]
  return png(size, (px, py) => {
    const x = ((px + 0.5) / size) * 2 - 1
    const y = ((py + 0.5) / size) * 2 - 1
    if (!inside(x * 1.25, -y * 1.25 + 0.15)) return [...bg, 255]
    const t = Math.min(1, Math.max(0, (y + 1) / 2))
    return [...[255, 120, 175].map((c, i) => Math.round(c * (1 - t) + [214, 51, 132][i] * t)), 255]
  })
}

const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#ffe9f1"/><path fill="#ff5c9a" d="M16 26S6 20 6 13.3C6 10 8.5 8 11.2 8c1.9 0 3.7.9 4.8 2.6C17.1 8.9 18.9 8 20.8 8 23.5 8 26 10 26 13.3 26 20 16 26 16 26z"/></svg>`

writeFileSync(`${outDir}/icon-192.png`, heart(192, false))
writeFileSync(`${outDir}/icon-512.png`, heart(512, false))
writeFileSync(`${outDir}/icon-maskable-512.png`, heart(512, true))
writeFileSync('public/favicon.svg', favicon)
console.log(`Icons written to ${outDir}`)
