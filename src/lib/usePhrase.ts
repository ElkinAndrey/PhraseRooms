import { useCallback, useEffect, useRef, useState } from 'react'
import type { AnimationEvent } from 'react'
import { createPhrasePicker } from './createPhrasePicker.ts'

const NEXT_KEYS = new Set([' ', 'Enter', 'ArrowRight', 'ArrowDown', 'PageDown'])

export function usePhrase(phrases: string[], showMs: number) {
  const [picker] = useState(() => createPhrasePicker(phrases))
  const [phrase, setPhrase] = useState(() => picker())
  const [leaving, setLeaving] = useState(false)
  const timer = useRef<number>(undefined)

  const schedule = useCallback(() => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setLeaving(true), showMs)
  }, [showMs])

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

  const onAnimationEnd = (e: AnimationEvent<HTMLParagraphElement>) => {
    if (e.animationName !== 'phrase-out') return
    setPhrase(picker())
    setLeaving(false)
    schedule()
  }

  return { phrase, leaving, showNext, onAnimationEnd }
}
