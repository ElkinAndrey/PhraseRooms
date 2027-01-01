import love from '../data/phrases/love.json' with { type: 'json' }
import jokes from '../data/phrases/jokes.json' with { type: 'json' }
import adult from '../data/phrases/adult.json' with { type: 'json' }
import say from '../data/phrases/say.json' with { type: 'json' }

export type Motif = 'heart' | 'bubble' | 'lips' | 'wink'

export type Room = {
  id: string
  path: string
  title: string
  heading: string
  description: string
  buttonLabel: string
  motif: Motif
  phrases: string[]
  showMs: number
  maxLen: number
  adultsOnly: boolean
}

export const rooms: Room[] = [
  {
    id: 'love',
    path: '/love',
    title: 'Я тебя люблю',
    heading: 'Для самой любимой',
    description: 'Нежные фразы, которые сменяют друг друга каждые пять секунд',
    buttonLabel: 'Ещё фраза',
    motif: 'heart',
    phrases: love,
    showMs: 5000,
    maxLen: 56,
    adultsOnly: false,
  },
  {
    id: 'jokes',
    path: '/jokes',
    title: 'Несмешные анекдоты',
    heading: 'Несмешные анекдоты',
    description: 'Анекдоты, которые смешные тем, что они не смешные',
    buttonLabel: 'Ещё анекдот',
    motif: 'bubble',
    phrases: jokes,
    showMs: 8000,
    maxLen: 130,
    adultsOnly: false,
  },
  {
    id: 'adult',
    path: '/adult',
    title: 'Фразы из порнухи',
    heading: 'Фразы из порнухи',
    description: 'Откровенные фразы из фильмов для взрослых',
    buttonLabel: 'Ещё фраза',
    motif: 'lips',
    phrases: adult,
    showMs: 5000,
    maxLen: 100,
    adultsOnly: true,
  },
  {
    id: 'say',
    path: '/say',
    title: 'Скажи…',
    heading: 'Скажи…',
    description: 'Поддёвки: скажи слово — и попался на глупую рифму',
    buttonLabel: 'Ещё поддёвка',
    motif: 'wink',
    phrases: say,
    showMs: 9000,
    maxLen: 120,
    adultsOnly: false,
  },
]

export function getRoom(id: string | undefined) {
  return rooms.find((room) => room.id === id)
}
