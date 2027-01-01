import type { CSSProperties } from 'react'
import type { Motif } from '../../app/themes.ts'

const PATHS = {
  heart:
    'M16 28S3 20.3 3 11.2C3 6.7 6.6 3.5 10.5 3.5c2.3 0 4.3 1 5.5 2.8 1.2-1.8 3.2-2.8 5.5-2.8 3.9 0 7.5 3.2 7.5 7.7C29 20.3 16 28 16 28z',
  bubble:
    'M8 3h16a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5h-10.5L7 29v-6a5 5 0 0 1-4-5V8a5 5 0 0 1 5-5zm3.5 8.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zm4.5 0a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zm4.5 0a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  lips: 'M2 16C5 11 9 7 13 8c1.5.3 2.3 1.5 3 2.5.7-1 1.5-2.2 3-2.5 4-1 8 3 13 8-4 6-9 9.5-16 9.5S6 22 2 16zm1-0.4q6.5 2.2 13 .6 6.5 1.6 13-.6v1.2q-6.5 2.4-13 .8-6.5 1.6-13-.8z',
  wink: 'M16 2a14 14 0 1 0 0 28 14 14 0 0 0 0-28zm-5 9.2a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8zm10 .1a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8zM9.4 19.6q6.6 5.2 13.2 0l-1.1 1.7q-5.5 4.2-11 0z',
}

export function RoomIcon({
  motif,
  className,
  style,
}: {
  motif: Motif
  className?: string
  style?: CSSProperties
}) {
  return (
    <svg
      className={className}
      style={style}
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
    >
      <path fillRule="evenodd" d={PATHS[motif]} />
    </svg>
  )
}

export function AppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect x="2" y="2" width="13" height="28" rx="4" fill="#8b5cf6" />
      <rect x="17" y="2" width="13" height="13" rx="4" fill="#ff5c9a" />
      <rect x="17" y="17" width="13" height="13" rx="4" fill="#d9a400" />
      <path
        fill="#fff"
        d="M23.5 12.2s-4.3-2.6-4.3-5.6c0-1.5 1.2-2.6 2.5-2.6.8 0 1.4.3 1.8 1 .4-.7 1-1 1.8-1 1.3 0 2.5 1.1 2.5 2.6 0 3-4.3 5.6-4.3 5.6z"
      />
    </svg>
  )
}
