import { useEffect, useRef, useState } from 'react'

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Eases a number toward its next value. Reduced-motion users jump straight
 * to the final readout instead of tweening.
 */
export function useAnimatedNumber(value: number, duration = 700): number {
  const [display, setDisplay] = useState(value)
  const fromRef = useRef(value)
  const frameRef = useRef<number | null>(null)

  useEffect(() => {
    if (prefersReducedMotion() || duration <= 0) {
      fromRef.current = value
      setDisplay(value)
      return
    }

    const from = fromRef.current
    if (from === value) {
      return
    }

    const startedAt = performance.now()
    const tick = (now: number) => {
      const elapsed = Math.min(1, (now - startedAt) / duration)
      const eased = 1 - (1 - elapsed) ** 3
      setDisplay(Math.round(from + (value - from) * eased))
      if (elapsed < 1) {
        frameRef.current = requestAnimationFrame(tick)
      } else {
        fromRef.current = value
        frameRef.current = null
      }
    }

    frameRef.current = requestAnimationFrame(tick)
    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current)
        frameRef.current = null
      }
      fromRef.current = value
    }
  }, [value, duration])

  return display
}
