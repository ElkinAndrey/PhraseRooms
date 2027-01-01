import type { AnimationEvent, CSSProperties } from 'react'
import type { Room } from '../../app/themes.ts'
import { Divider } from '../divider/Divider.tsx'
import { RoomIcon } from '../room-icon/RoomIcon.tsx'
import './PhraseCard.css'

type PhraseCardProps = {
  room: Room
  phrase: string
  leaving: boolean
  onAnimationEnd: (event: AnimationEvent<HTMLParagraphElement>) => void
}

function phraseSize(phrase: string) {
  if (phrase.includes('\n')) return 'phrase--dialog'
  if (phrase.length > 60) return 'phrase--tiny'
  if (phrase.length > 34) return 'phrase--small'
  if (phrase.length <= 24) return 'phrase--big'
  return ''
}

export default function PhraseCard({ room, phrase, leaving, onAnimationEnd }: PhraseCardProps) {
  return (
    <section className="card" style={{ '--show-ms': `${room.showMs}ms` } as CSSProperties}>
      <header className="card__top">
        <p className="card__eyebrow">{room.heading}</p>
      </header>
      <Divider motif={room.motif} />

      <div className="card__stage">
        <RoomIcon motif={room.motif} className="card__watermark" />
        <p
          key={phrase}
          className={`phrase ${phraseSize(phrase)} ${leaving ? 'phrase--out' : 'phrase--in'}`}
          aria-live="polite"
          onAnimationEnd={onAnimationEnd}
        >
          {phrase}
        </p>
      </div>

      <Divider motif={room.motif} />

      <div className="card__timer" aria-hidden="true">
        <span
          key={phrase}
          className={`card__timer-line ${leaving ? 'card__timer-line--out' : ''}`}
        />
      </div>

      <div className="card__bottom">
        <button className="card__button" type="button">
          <RoomIcon motif={room.motif} />
          {room.buttonLabel}
        </button>
        <span className="card__hint">или нажми в любом месте</span>
      </div>
    </section>
  )
}
