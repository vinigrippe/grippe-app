import { useEffect, useRef } from 'react'
import { effects } from '../config/effects'

/** Turbulence-displacement filters for DOM drawings; re-seeded to mimic line boil. */
const FILTERS = [
  { id: 'boil', frequency: 0.03, scale: 5 },
  { id: 'boil-panel', frequency: 0.01, scale: 16 },
]
const SEED_FRAMES = 4

export function BoilFilters() {
  const turbulences = useRef<SVGFETurbulenceElement[]>([])

  useEffect(() => {
    if (!effects.boilFps) return
    let frame = 0
    const id = window.setInterval(() => {
      frame = (frame + 1) % SEED_FRAMES
      turbulences.current.forEach((t) => t.setAttribute('seed', String(frame + 1)))
    }, 1000 / effects.boilFps)
    return () => window.clearInterval(id)
  }, [])

  return (
    <svg className="filters" aria-hidden="true" focusable="false">
      <defs>
        {FILTERS.map((filter, i) => (
          <filter key={filter.id} id={filter.id} x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence
              ref={(el) => {
                if (el) turbulences.current[i] = el
              }}
              type="fractalNoise"
              baseFrequency={filter.frequency}
              numOctaves={2}
              seed={1}
              result="noise"
            />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale={filter.scale} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        ))}
      </defs>
    </svg>
  )
}
