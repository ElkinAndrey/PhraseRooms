import { useMemo } from 'react'
import type { CSSProperties } from 'react'
import './Background.css'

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

export default function Background() {
  const hearts = useMemo(() => makeHearts(28), [])

  return (
    <>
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
    </>
  )
}
