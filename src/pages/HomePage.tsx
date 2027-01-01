import { Link } from 'react-router'
import { rooms } from '../app/themes.ts'
import { AppIcon, RoomIcon } from '../components/room-icon/RoomIcon.tsx'
import { useTheme } from '../lib/useTheme.ts'
import './HomePage.css'

function countLabel(count: number, one: string, few: string, many: string) {
  const mod100 = count % 100
  const mod10 = count % 10
  const form =
    mod100 >= 11 && mod100 <= 14 ? many : mod10 === 1 ? one : mod10 >= 2 && mod10 <= 4 ? few : many
  return `${count} ${form}`
}

export default function HomePage() {
  useTheme('home', 'PhraseRooms')

  return (
    <main className="page page--home">
      <div className="home">
        <header className="home__header">
          <AppIcon className="home__logo" />
          <h1 className="home__title">PhraseRooms</h1>
          <p className="home__tagline">Выбери комнату — в каждой свои фразы</p>
        </header>

        <nav className="home__rooms" aria-label="Комнаты">
          {rooms.map((room) => (
            <Link
              key={room.id}
              to={room.path}
              className="room-card"
              data-theme={room.id}
              aria-label={`${room.title}${room.adultsOnly ? ' 18 плюс' : ''}`}
            >
              <RoomIcon motif={room.motif} className="room-card__icon" />
              <span className="room-card__body">
                <span className="room-card__title">
                  {room.title}
                  {room.adultsOnly && <span className="room-card__badge">18+</span>}
                </span>
                <span className="room-card__description">{room.description}</span>
                <span className="room-card__meta">
                  {countLabel(room.phrases.length, ...room.forms)}
                </span>
              </span>
            </Link>
          ))}
        </nav>
      </div>
    </main>
  )
}
