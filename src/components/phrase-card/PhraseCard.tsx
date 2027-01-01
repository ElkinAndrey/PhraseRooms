import type { AnimationEvent } from 'react'
import { Divider } from '../divider/Divider.tsx'
import { HeartIcon } from '../heart-icon/HeartIcon.tsx'
import './PhraseCard.css'

type PhraseCardProps = {
  phrase: string
  leaving: boolean
  onAnimationEnd: (event: AnimationEvent<HTMLParagraphElement>) => void
}

function phraseSize(phrase: string) {
  if (phrase.length > 34) return 'phrase--small'
  if (phrase.length <= 24) return 'phrase--big'
  return ''
}

export default function PhraseCard({ phrase, leaving, onAnimationEnd }: PhraseCardProps) {
  return (
    <section className="card">
      <header className="card__top">
        <p className="card__eyebrow">Для самой любимой</p>
      </header>
      <Divider />

      <div className="card__stage">
        <HeartIcon className="card__watermark" />
        <p
          key={phrase}
          className={`phrase ${phraseSize(phrase)} ${leaving ? 'phrase--out' : 'phrase--in'}`}
          aria-live="polite"
          onAnimationEnd={onAnimationEnd}
        >
          {phrase}
        </p>
      </div>

      <Divider />

      <div className="card__timer" aria-hidden="true">
        <span
          key={phrase}
          className={`card__timer-line ${leaving ? 'card__timer-line--out' : ''}`}
        />
      </div>

      <div className="card__bottom">
        <button className="card__button" type="button">
          <HeartIcon />
          Ещё фраза
        </button>
        <span className="card__hint">или нажми в любом месте</span>
      </div>
    </section>
  )
}
