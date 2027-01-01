import { Link, useParams } from 'react-router'
import { getRoom } from '../app/themes.ts'
import type { Room } from '../app/themes.ts'
import Background from '../components/background/Background.tsx'
import PhraseCard from '../components/phrase-card/PhraseCard.tsx'
import { usePhrase } from '../lib/usePhrase.ts'
import { useTheme } from '../lib/useTheme.ts'

export default function RoomPage() {
  const { roomId } = useParams()
  const room = getRoom(roomId)
  if (!room) return null
  return <RoomView key={room.id} room={room} />
}

function RoomView({ room }: { room: Room }) {
  useTheme(room.id, `${room.title} — PhraseRooms`)
  const { phrase, leaving, showNext, onAnimationEnd } = usePhrase(room.phrases, room.showMs)

  return (
    <main
      className="page page--room"
      onClick={(e) => {
        if (!(e.target as Element).closest('a')) showNext()
      }}
    >
      <Background motif={room.motif} />
      <Link className="home-link" to="/">
        Все комнаты
      </Link>
      <PhraseCard room={room} phrase={phrase} leaving={leaving} onAnimationEnd={onAnimationEnd} />
    </main>
  )
}
