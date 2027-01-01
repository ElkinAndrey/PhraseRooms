import { pathToFileURL } from 'node:url'

const load = (path) => import(pathToFileURL(path).href)
const { rooms } = await load('src/app/themes.ts')
const { createPhrasePicker, phrasesAreSimilar } = await load('src/lib/createPhrasePicker.ts')

const WINDOW = 4
const ROUNDS = 30000
let failed = false

for (const room of rooms) {
  const { phrases } = room
  const normalized = phrases.map((p) => p.toLowerCase().replace(/\s+/g, ' ').trim())
  const duplicates = normalized.filter((p, i) => normalized.indexOf(p) !== i)
  const tooLong = phrases.filter((p) => p.length > room.maxLen)
  const foreign = phrases.filter(
    (p) => /[a-zA-Z]/.test(p) || /[;:]{2,}|[{}]|\/\/|,\s*,/.test(p) || p !== p.trim(),
  )

  const pick = createPhrasePicker(phrases)
  const similar = Array.from({ length: WINDOW }, () => 0)
  const random = Array.from({ length: WINDOW }, () => 0)
  const repeats = { adjacent: 0, window: 0 }
  const history = []
  for (let i = 0; i < ROUNDS; i++) {
    const phrase = pick()
    for (let distance = 1; distance <= WINDOW; distance++) {
      const prev = history[history.length - distance]
      if (prev === undefined) continue
      if (phrasesAreSimilar(prev, phrase)) similar[distance - 1]++
      if (prev === phrase) repeats[distance === 1 ? 'adjacent' : 'window']++
      if (phrasesAreSimilar(prev, phrases[Math.floor(Math.random() * phrases.length)])) {
        random[distance - 1]++
      }
    }
    history.push(phrase)
    if (history.length > WINDOW) history.shift()
  }

  console.log(`\n== ${room.title}: ${phrases.length} (лимит ${room.maxLen} символов)`)
  console.log(
    `Похожие рядом на 100 показов, окно ${WINDOW}: пикер ${similar.map((n) => (n / (ROUNDS / 100)).toFixed(2)).join(' / ')} | рандом ${random.map((n) => (n / (ROUNDS / 100)).toFixed(2)).join(' / ')}`,
  )
  console.log(`Повторы подряд: ${repeats.adjacent}, в окне: ${repeats.window}`)

  const problems = [
    duplicates.length && `дубли: ${duplicates.length}`,
    tooLong.length && `длиннее ${room.maxLen}: ${tooLong.length}`,
    foreign.length && `посторонние символы: ${foreign.length}`,
    repeats.adjacent && 'есть повторы подряд',
  ].filter(Boolean)
  if (problems.length) {
    failed = true
    console.error('Ошибки: ' + problems.join('; '))
  } else {
    console.log('Ошибок нет')
  }
}

process.exit(failed ? 1 : 0)
