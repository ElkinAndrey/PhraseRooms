import { useCallback, useEffect, useRef, useState } from 'react'
import type { AnimationEvent } from 'react'
import phrases from '../data/phrases.json'
import { createPhrasePicker } from '../lib/createPhrasePicker.ts'
import Background from '../components/background/Background.tsx'
import PhraseCard from '../components/phrase-card/PhraseCard.tsx'
import './App.css'

const SHOW_MS = 5000
const NEXT_KEYS = new Set([' ', 'Enter', 'ArrowRight', 'ArrowDown', 'PageDown'])

const pick = createPhrasePicker(phrases)

export default function App() {
  const [phrase, setPhrase] = useState(pick)
  const [leaving, setLeaving] = useState(false)
  const timer = useRef<number>(undefined)

  const schedule = useCallback(() => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setLeaving(true), SHOW_MS)
  }, [])

  const showNext = useCallback(() => setLeaving(true), [])

  useEffect(() => {
    schedule()
    return () => window.clearTimeout(timer.current)
  }, [schedule])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || !NEXT_KEYS.has(e.key)) return
      e.preventDefault()
      showNext()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [showNext])

  const handleAnimationEnd = (e: AnimationEvent<HTMLParagraphElement>) => {
    if (e.animationName !== 'phrase-out') return
    setPhrase(pick())
    setLeaving(false)
    schedule()
  }

  return (
    <main className="page" onClick={showNext}>
      <Background />
      <PhraseCard phrase={phrase} leaving={leaving} onAnimationEnd={handleAnimationEnd} />
    </main>
  )
}
