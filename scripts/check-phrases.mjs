import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const phrases = JSON.parse(
  readFileSync(new URL('../src/data/phrases.json', import.meta.url), 'utf8'),
)
const { createPhrasePicker, phrasesAreSimilar } = await import(
  pathToFileURL('src/lib/createPhrasePicker.ts').href
)

const normalized = phrases.map((p) => p.toLowerCase().replace(/\s+/g, ' ').trim())
const duplicates = normalized.filter((p, i) => normalized.indexOf(p) !== i)
const tooLong = phrases.filter((p) => p.length > 56)
const foreign = phrases.filter((p) => /[a-zA-Z]/.test(p) || /[.;:]{2,}|[{}]|\/\/|,\s*,/.test(p))

console.log(`Фраз: ${phrases.length}`)

const WINDOW = 4
const rounds = 30000
const pick = createPhrasePicker(phrases)
const similarStreak = Array.from({ length: WINDOW }, () => 0)
const repeats = { adjacent: 0, window: 0 }
const randomAdjacent = Array.from({ length: WINDOW }, () => 0)
const history = []
for (let i = 0; i < rounds; i++) {
  const phrase = pick()
  for (let distance = 1; distance <= WINDOW; distance++) {
    const prev = history[history.length - distance]
    if (prev === undefined) continue
    if (phrasesAreSimilar(prev, phrase)) similarStreak[distance - 1]++
    if (prev === phrase) repeats[distance === 1 ? 'adjacent' : 'window']++
    const random = phrases[Math.floor(Math.random() * phrases.length)]
    if (phrasesAreSimilar(random, prev)) randomAdjacent[distance - 1]++
  }
  history.push(phrase)
  if (history.length > WINDOW) history.shift()
}

console.log('Похожие фразы рядом (на 100 показов):')
similarStreak.forEach((count, i) =>
  console.log(
    `  через ${i + 1}: пикер ${(count / (rounds / 100)).toFixed(2)} | простой рандом ${(randomAdjacent[i] / (rounds / 100)).toFixed(2)}`,
  ),
)
console.log(`Повторы подряд: ${repeats.adjacent}, в окне из ${WINDOW}: ${repeats.window}`)

const problems = [
  duplicates.length && `дубли: ${duplicates.length}`,
  tooLong.length && `длиннее 56 символов: ${tooLong.length}`,
  foreign.length && `посторонние символы: ${foreign.length}`,
  repeats.adjacent && 'есть повторы подряд',
].filter(Boolean)
if (problems.length) {
  console.error('Ошибки: ' + problems.join('; '))
  process.exit(1)
}
console.log('Ошибок нет')
