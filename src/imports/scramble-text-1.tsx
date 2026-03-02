'use client'

import { useEffect, useRef } from 'react'

// Quint.inOut — slow start, slow end (matches soulwire's decode easing)
function quintInOut(t: number): number {
  return t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Soulwire's base scramble charset: __-—/\|<>
const BASE_CHARSET = ['_', '_', '-', '—', '/', '\\', '|', '<', '>']

type QueueEntry = {
  index: number
  char: string
  temp: string
}

type ScrambleTextProps = {
  text: string
  className?: string
  // Total animation duration in seconds (soulwire uses 2s for about text)
  duration?: number
  // Delay before animation starts in seconds
  delay?: number
}

export function ScrambleText({
  text,
  className,
  duration = 2,
  delay = 0,
}: ScrambleTextProps) {
  const elRef = useRef<HTMLSpanElement>(null)
  const rafRef = useRef<number>(0)

  useEffect(() => {
    const el = elRef.current
    if (!el) return

    // Build character queue from text
    const chars = text.split('')
    const queue: QueueEntry[] = chars.map((char, index) => ({
      index,
      char,
      temp: '',
    }))

    // Shuffle so characters resolve in random order (not left-to-right)
    const shuffledQueue = shuffle(queue)

    // Charset = base scramble chars + actual chars from the target text
    // This makes the noise feel "related" to the final text
    const uniqueTextChars = [
      ...new Set(chars.map((c) => c.toLowerCase()).filter((c) => c.trim())),
    ]
    const charset = [...BASE_CHARSET, ...uniqueTextChars]
    const randomChar = () => charset[Math.floor(Math.random() * charset.length)]

    // All positions start empty
    const initial = chars.map(() => '')

    // Soulwire's three power curves that drive the three phases
    const SHOW_POWER = 0.5   // how fast chars become "visible" at all  (sqrt-ish — aggressive)
    const MASH_POWER = 2     // how fast chars enter the scramble phase   (quadratic)
    const DONE_POWER = 15    // how fast chars lock to their final value  (almost instant at end)
    const MUTATION = 0.15    // chance to swap to a new random char each frame

    // Wrapped scramble/cursor chars render at low opacity (matches soulwire's .temp { opacity: 0.25 })
    const wrapTemp = (c: string) => `<span class="scramble-temp">${c}</span>`
    const CURSOR = wrapTemp('-')

    let startTime: number | null = null

    function frame(timestamp: number) {
      if (!startTime) startTime = timestamp
      const elapsed = timestamp - startTime - delay * 1000

      if (elapsed < 0) {
        rafRef.current = requestAnimationFrame(frame)
        return
      }

      const rawT = Math.min(elapsed / (duration * 1000), 1)
      // 1.01× clamp matches soulwire's `Math.min(1, 1.01 * progress)` trick
      const progress = Math.min(1, 1.01 * quintInOut(rawT))

      const showCount = ~~(Math.pow(progress, SHOW_POWER) * shuffledQueue.length)
      const mashCount = ~~(Math.pow(progress, MASH_POWER) * shuffledQueue.length)
      const doneCount = ~~(Math.pow(progress, DONE_POWER) * shuffledQueue.length)

      const current = [...initial]

      for (let l = 0; l < showCount; l++) {
        const entry = shuffledQueue[l]
        let char: string

        if (l <= doneCount) {
          // Phase 3: locked to final character
          char = entry.char
        } else if (l <= mashCount) {
          // Phase 2: scrambling through random chars
          if (!entry.temp || Math.random() < MUTATION) {
            entry.temp = randomChar()
          }
          char = wrapTemp(entry.temp)
        } else {
          // Phase 1: cursor dash — not yet revealed
          char = CURSOR
        }

        current[entry.index] = char
      }

      if (el) el.innerHTML = current.join('')

      if (rawT < 1) {
        rafRef.current = requestAnimationFrame(frame)
      }
    }

    rafRef.current = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(rafRef.current)
    }
  }, [text, duration, delay])

  return <span ref={elRef} className={className} />
}
