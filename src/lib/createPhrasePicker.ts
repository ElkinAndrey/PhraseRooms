import { phrases } from '../data/phrases.ts'

const STOP_WORDS = new Set(
  'тебя тебе тобой мой моя моё мои меня мне мной это что как когда даже ещё уже чем весь всей всего все всё для без чтобы только самый самая самое самые'
    .split(' ')
    .filter(Boolean),
)
const SIMILARITY = 0.6
const RECENT_SIZE = 4
const ATTEMPTS = 30

function stems(phrase: string): string[] {
  return [
    ...new Set(
      phrase
        .toLowerCase()
        .replace(/ё/g, 'е')
        .split(/[^а-я]+/)
        .filter((word) => word.length >= 3 && !STOP_WORDS.has(word))
        .map((word) => word.slice(0, 5)),
    ),
  ]
}

function stemsAreSimilar(left: string[], right: string[]) {
  const shared = left.filter((stem) => right.includes(stem)).length
  return shared > 0 && shared / Math.min(left.length, right.length) >= SIMILARITY
}

export function phrasesAreSimilar(a: string, b: string) {
  return stemsAreSimilar(stems(a), stems(b))
}

export function createPhrasePicker() {
  const signatures = new Map(phrases.map((phrase) => [phrase, stems(phrase)]))
  const isFresh = (phrase: string) =>
    recent.every((prev) => !stemsAreSimilar(signatures.get(phrase)!, signatures.get(prev)!))
  let bag: string[] = []
  const recent: string[] = []

  return () => {
    if (bag.length === 0) bag = phrases.toSorted(() => Math.random() - 0.5)
    let next = bag.pop()!
    for (let attempt = 1; attempt < ATTEMPTS && bag.length > 0; attempt++) {
      if (isFresh(next)) break
      bag.splice(Math.floor(Math.random() * bag.length), 0, next)
      next = bag.pop()!
    }
    recent.push(next)
    if (recent.length > RECENT_SIZE) recent.shift()
    return next
  }
}
