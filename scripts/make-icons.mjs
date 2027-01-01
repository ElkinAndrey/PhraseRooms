import { deflateSync } from 'node:zlib'
import { mkdirSync, writeFileSync } from 'node:fs'

const [outDir = 'public/icons'] = process.argv.slice(2)
mkdirSync(outDir, { recursive: true })
mkdirSync('public/favicons', { recursive: true })

const SUPERSAMPLING = 4

const COLORS = {
  homeTop: [243, 238, 252],
  homeBottom: [226, 212, 247],
  homeShadow: [104, 72, 158],
  violet: [139, 92, 246],
  violetLight: [167, 130, 250],
  pink: [214, 51, 132],
  pinkLight: [255, 92, 154],
  mustard: [217, 164, 0],
  mustardLight: [240, 185, 20],
  white: [255, 255, 255],
}

const clamp01 = (x) => Math.min(1, Math.max(0, x))
const mix = (a, b, t) => a.map((c, i) => c + (b[i] - c) * clamp01(t))

function insideHeart(x, y) {
  const a = x * x + y * y - 1
  return a * a * a - x * x * y * y * y <= 0
}

function roundedRect(x, y, cx, cy, halfW, halfH, radius) {
  const qx = Math.abs(x - cx) - (halfW - radius)
  const qy = Math.abs(y - cy) - (halfH - radius)
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - radius
}

const MARK = { half: 0.34, gap: 0.016, radius: 0.085 }
const MASKABLE_MARK = { half: 0.27, gap: 0.013, radius: 0.068 }

function markScene(u, v, mark) {
  const x = u - 0.5
  const y = v - 0.5
  const { half, gap, radius } = mark

  let color = mix(COLORS.homeTop, COLORS.homeBottom, (u + v) / 2)
  const shadow = clamp01(0.5 - roundedRect(x, y, 0, 0.026, half, half, radius) / 0.07)
  color = mix(color, COLORS.homeShadow, shadow * 0.26)
  if (roundedRect(x, y, 0, 0, half, half, radius) > 0) return color

  color = mix(COLORS.white, [250, 247, 255], (u + v) / 2)

  const tileHalf = (half - gap * 1.5) / 2
  const tileRadius = radius * 0.5
  const offset = gap / 2 + tileHalf
  const tile = (cx, cy, top, bottom) =>
    roundedRect(x, y, cx, cy, tileHalf, tileHalf, tileRadius) <= 0 &&
    mix(top, bottom, (v - (0.5 + cy - tileHalf)) / (2 * tileHalf))

  const upper = -offset
  const lower = offset

  const left = tile(-offset, upper, COLORS.violet, COLORS.violetLight)
  if (left) color = left

  const right = tile(offset, upper, COLORS.pinkLight, COLORS.pink)
  if (right) {
    color = right
    const size = tileHalf * 0.44
    const hx = (x - offset) / size
    const hy = (upper - y) / size + 0.08
    if (insideHeart(hx / 1.26, hy / 1.26)) color = COLORS.white
  }

  const bottomTile =
    roundedRect(x, y, 0, lower, 2 * tileHalf + gap, tileHalf, tileRadius) <= 0 &&
    mix(COLORS.mustardLight, COLORS.mustard, (v - (0.5 + lower - tileHalf)) / (2 * tileHalf))
  if (bottomTile) color = bottomTile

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

const saveIcon = (name, size, mark) =>
  writeFileSync(
    `${outDir}/${name}`,
    png(
      size,
      render(size, (u, v) => markScene(u, v, mark)),
    ),
  )

saveIcon('icon-192.png', 192, MARK)
saveIcon('icon-512.png', 512, MARK)
saveIcon('icon-maskable-512.png', 512, MASKABLE_MARK)

const HEART =
  'M16 28S3 20.3 3 11.2C3 6.7 6.6 3.5 10.5 3.5c2.3 0 4.3 1 5.5 2.8 1.2-1.8 3.2-2.8 5.5-2.8 3.9 0 7.5 3.2 7.5 7.7C29 20.3 16 28 16 28z'

const homeMark = `
  <rect x="5" y="5" width="22" height="22" rx="6.5" fill="#fff"/>
  <rect x="6" y="6" width="9.4" height="9.4" rx="2.6" fill="#8b5cf6"/>
  <rect x="16.6" y="6" width="9.4" height="9.4" rx="2.6" fill="#ff5c9a"/>
  <rect x="6" y="16.6" width="20.4" height="9.4" rx="2.6" fill="#f0b914"/>
  <path fill="#fff" transform="translate(18.26 7.71) scale(0.19)" d="${HEART}"/>
`

const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">${body}</svg>\n`

const homeSvg = svg(
  `  <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3eefc"/><stop offset="1" stop-color="#e2d4f7"/></linearGradient></defs>
  <rect width="32" height="32" rx="7" fill="url(#bg)"/>
${homeMark}`,
)

const roomSvg = (fill, body) =>
  svg(`  <rect width="32" height="32" rx="7" fill="${fill}"/>\n  <g fill="#fff">${body}</g>\n`)

const loveSvg = roomSvg(
  '#d63384',
  `<path transform="translate(4.8 4.98) scale(0.7)" d="${HEART}"/>`,
)
const jokesSvg = roomSvg(
  '#d9a400',
  `<path d="M9 6h14a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4h-9l-5 4v-4h0a4 4 0 0 1-4-4v-8a4 4 0 0 1 4-4z"/>
  <g fill="#d9a400"><circle cx="11" cy="14" r="1.6"/><circle cx="16" cy="14" r="1.6"/><circle cx="21" cy="14" r="1.6"/></g>`,
)
const adultSvg = roomSvg(
  '#e0245e',
  `<path d="M3 15.5c3.2-4.3 6-6.5 8.7-6.5 1.7 0 2.8 1.5 4.3 1.5s2.6-1.5 4.3-1.5c2.7 0 5.5 2.2 8.7 6.5-3.2 4.8-7.3 7.5-13 7.5s-9.8-2.7-13-7.5z"/>
  <path fill="none" stroke="#e0245e" stroke-width="1.6" stroke-linecap="round" d="M6.2 15.5c3.3 1.2 6.5 1.8 9.8 1.8s6.5-.6 9.8-1.8"/>`,
)

writeFileSync('public/favicon.svg', homeSvg)
writeFileSync('public/favicons/home.svg', homeSvg)
writeFileSync('public/favicons/love.svg', loveSvg)
writeFileSync('public/favicons/jokes.svg', jokesSvg)
writeFileSync('public/favicons/adult.svg', adultSvg)
console.log(`Icons written to ${outDir} and public/favicons`)
