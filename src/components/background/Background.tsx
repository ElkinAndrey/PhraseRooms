import { useMemo } from 'react'
import type { CSSProperties } from 'react'
import type { Motif } from '../../app/themes.ts'
import { RoomIcon } from '../room-icon/RoomIcon.tsx'
import './Background.css'

type Floater = {
  id: number
  left: number
  size: number
  duration: number
  delay: number
  drift: number
  opacity: number
}

function makeFloaters(count: number): Floater[] {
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

export default function Background({ motif, count = 28 }: { motif: Motif; count?: number }) {
  const floaters = useMemo(() => makeFloaters(count), [count])

  return (
    <>
      <div className="glow glow--one" />
      <div className="glow glow--two" />
      <div className="glow glow--three" />

      <div className="floaters" aria-hidden="true">
        {floaters.map((f) => (
          <RoomIcon
            key={f.id}
            motif={motif}
            className="floater"
            style={
              {
                '--left': `${f.left}%`,
                '--size': `${f.size}px`,
                '--duration': `${f.duration}s`,
                '--delay': `${f.delay}s`,
                '--drift': `${f.drift}px`,
                '--opacity': f.opacity,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </>
  )
}
