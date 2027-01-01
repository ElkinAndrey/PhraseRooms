import { deflateSync } from 'node:zlib'
import { mkdirSync, writeFileSync } from 'node:fs'

const [outDir = 'public/icons'] = process.argv.slice(2)
mkdirSync(outDir, { recursive: true })

const SUPERSAMPLING = 4

const clamp01 = (x) => Math.min(1, Math.max(0, x))
const mix = (a, b, t) => a.map((c, i) => c + (b[i] - c) * clamp01(t))
const insideHeart = (x, y) => {
  const a = x * x + y * y - 1
  return a * a * a - x * x * y * y * y <= 0
}

function roundedRectDistance(x, y, half, radius) {
  const qx = Math.abs(x) - (half - radius)
  const qy = Math.abs(y) - (half - radius)
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - radius
}

const CARD = { half: 0.36, inset: 0.035, radius: 0.085, dashes: 28, dashWidth: 0.009 }
const MASKABLE_CARD = { half: 0.285, inset: 0.028, radius: 0.07, dashes: 24, dashWidth: 0.008 }

function cardScene(u, v, card) {
  const x = u - 0.5
  const y = v - 0.5
  let color = mix([255, 232, 242], [255, 166, 202], (u + v) / 2)

  const shadow = clamp01(0.5 - roundedRectDistance(x, y - 0.022, card.half, card.radius) / 0.07)
  color = mix(color, [200, 40, 115], shadow * 0.3)

  if (roundedRectDistance(x, y, card.half, card.radius) > 0) return color

  color = mix([255, 249, 252], [255, 236, 244], (u + v) / 2)

  const innerHalf = card.half - card.inset
  const innerRadius = card.radius - card.inset / 2
  const onFrame = Math.abs(roundedRectDistance(x, y, innerHalf, innerRadius))
  if (onFrame < card.dashWidth) {
    const straight = innerHalf - innerRadius
    const dx = Math.max(0, Math.abs(x) - straight)
    const dy = Math.max(0, Math.abs(y) - straight)
    const arc =
      straight -
      Math.min(Math.abs(x), straight) +
      innerRadius * Math.atan2(dy, dx) +
      (straight - Math.min(Math.abs(y), straight))
    const quarter = 2 * straight + (Math.PI / 2) * innerRadius
    const phase = ((((arc / quarter) * (card.dashes / 4)) % 1) + 1) % 1
    if (phase < 0.62) color = mix(color, [255, 92, 154], 0.9)
  }

  const scale = card.half / 0.36
  const size = 0.17 * scale
  const hx = x / size
  const hy = -(y - 0.125 * size) / size
  if (insideHeart(hx, hy)) {
    color = mix([255, 134, 182], [219, 45, 125], (v - (0.5 - 1.125 * size)) / (2.25 * size))
    const gloss = 1 - ((hx + 0.45) / 0.6) ** 2 - ((hy - 0.4) / 0.5) ** 2
    if (gloss > 0) color = mix(color, [255, 255, 255], 0.5 * gloss ** 1.3)
  }

  const small = { x: 0.5 + 0.165 * scale, y: 0.5 - 0.155 * scale, size: 0.068 * scale }
  const sx = (u - small.x) / small.size
  const sy = -(v - small.y + 0.125 * small.size) / small.size
  if (insideHeart(sx / 1.26, sy / 1.26)) {
    color = [255, 255, 255]
    if (insideHeart(sx, sy))
      color = mix([255, 150, 192], [240, 70, 145], (v - small.y + 0.08) / 0.16)
  }

  return color
}

function render(size, scene) {
  const n = SUPERSAMPLING
  const pixels = Buffer.alloc(size * size * 4)
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      let r = 0
      let g = 0
      let b = 0
      for (let j = 0; j < n; j++) {
        for (let i = 0; i < n; i++) {
          const c = scene((px + (i + 0.5) / n) / size, (py + (j + 0.5) / n) / size)
          r += c[0]
          g += c[1]
          b += c[2]
        }
      }
      const k = n * n
      const o = (py * size + px) * 4
      pixels[o] = Math.round(r / k)
      pixels[o + 1] = Math.round(g / k)
      pixels[o + 2] = Math.round(b / k)
      pixels[o + 3] = 255
    }
  }
  return pixels
}

function png(size, pixels) {
  const raw = Buffer.alloc((size * 4 + 1) * size)
  for (let y = 0; y < size; y++) {
    const row = y * (size * 4 + 1)
    raw[row] = 0
    pixels.copy(raw, row + 1, y * size * 4, (y + 1) * size * 4)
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
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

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

writeFileSync(
  `${outDir}/icon-192.png`,
  png(
    192,
    render(192, (u, v) => cardScene(u, v, CARD)),
  ),
)
writeFileSync(
  `${outDir}/icon-512.png`,
  png(
    512,
    render(512, (u, v) => cardScene(u, v, CARD)),
  ),
)
writeFileSync(
  `${outDir}/icon-maskable-512.png`,
  png(
    512,
    render(512, (u, v) => cardScene(u, v, MASKABLE_CARD)),
  ),
)

const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffe8f2"/>
      <stop offset="1" stop-color="#ffa6ca"/>
    </linearGradient>
  </defs>
  <rect width="32" height="32" rx="8" fill="url(#bg)"/>
  <rect x="5.5" y="5.5" width="21" height="21" rx="5" fill="#fff" stroke="#ff5c9a" stroke-width="1.2" stroke-dasharray="2.2 1.6"/>
  <path fill="#db2d7d" d="M16 24.4S8.6 19.9 8.6 14.5c0-2.7 2.1-4.6 4.4-4.6 1.3 0 2.4.6 3 1.6.6-1 1.7-1.6 3-1.6 2.3 0 4.4 1.9 4.4 4.6 0 5.4-7.4 9.9-7.4 9.9z"/>
</svg>
`
writeFileSync('public/favicon.svg', favicon)
console.log(`Icons written to ${outDir}`)
