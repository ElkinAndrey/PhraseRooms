import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { AnimationEvent, CSSProperties } from 'react'
import './App.css'
import { createPhrasePicker, phrases } from './phrases.ts'

const SHOW_MS = 5000

const pick = createPhrasePicker()

function phraseSize(phrase: string) {
  if (phrase.length > 34) return 'phrase--small'
  if (phrase.length <= 24) return 'phrase--big'
  return ''
}

type Heart = {
  id: number
  left: number
  size: number
  duration: number
  delay: number
  drift: number
  opacity: number
}

function makeHearts(count: number): Heart[] {
  return Array.from({ length: count }, (_, id) => ({
    id,
    left: Math.random() * 100,
    size: 14 + Math.random() * 26,
    duration: 14 + Math.random() * 16,
    delay: -Math.random() * 30,
    drift: -80 + Math.random() * 160,
    opacity: 0.25 + Math.random() * 0.5,
  }))
}

function HeartIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d="M16 28S3 20.3 3 11.2C3 6.7 6.6 3.5 10.5 3.5c2.3 0 4.3 1 5.5 2.8 1.2-1.8 3.2-2.8 5.5-2.8 3.9 0 7.5 3.2 7.5 7.7C29 20.3 16 28 16 28z" />
    </svg>
  )
}

function Divider() {
  return (
    <div className="card__divider" aria-hidden="true">
      <HeartIcon className="card__divider-heart" />
      <HeartIcon className="card__divider-heart card__divider-heart--big" />
      <HeartIcon className="card__divider-heart" />
    </div>
  )
}

export default function App() {
  const [phrase, setPhrase] = useState(pick)
  const [leaving, setLeaving] = useState(false)
  const timer = useRef<number>(undefined)
  const hearts = useMemo(() => makeHearts(28), [])

  const schedule = useCallback(() => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setLeaving(true), SHOW_MS)
  }, [])

  useEffect(() => {
    schedule()
    return () => window.clearTimeout(timer.current)
  }, [schedule])

  const handleAnimationEnd = (e: AnimationEvent<HTMLParagraphElement>) => {
    if (e.animationName !== 'phrase-out') return
    setPhrase(pick())
    setLeaving(false)
    schedule()
  }

  return (
    <main className="page" onClick={() => setLeaving(true)}>
      <div className="glow glow--one" />
      <div className="glow glow--two" />
      <div className="glow glow--three" />

      <div className="hearts" aria-hidden="true">
        {hearts.map((h) => (
          <span
            key={h.id}
            className="heart"
            style={
              {
                '--left': `${h.left}%`,
                '--size': `${h.size}px`,
                '--duration': `${h.duration}s`,
                '--delay': `${h.delay}s`,
                '--drift': `${h.drift}px`,
                '--opacity': h.opacity,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <section className="card">
        <header className="card__top">
          <p className="card__eyebrow">Для самой любимой</p>
          <span className="card__count">
            № {phrases.indexOf(phrase) + 1} из {phrases.length}
          </span>
        </header>
        <Divider />

        <div className="card__stage">
          <HeartIcon className="card__watermark" />
          <p
            key={phrase}
            className={`phrase ${phraseSize(phrase)} ${leaving ? 'phrase--out' : 'phrase--in'}`}
            aria-live="polite"
            onAnimationEnd={handleAnimationEnd}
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
    </main>
  )
}
