import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { useRef } from 'react'
import { palette } from '../config/theme'

const SHIFT = 14

/** Elastic per-character nudge on hover, for `.cta__icon` + `.cta__label` pairs. */
export function useCharHover<T extends HTMLElement>() {
  const scope = useRef<T>(null)
  const split = useRef<SplitText | null>(null)
  const timeline = useRef<gsap.core.Timeline | null>(null)

  const { contextSafe } = useGSAP(
    () => {
      const label = scope.current?.querySelector('.cta__label')
      if (label) split.current = SplitText.create(label, { type: 'chars' })
    },
    { scope },
  )

  const enter = contextSafe(() => {
    const chars = split.current?.chars
    if (!chars) return
    timeline.current?.kill()
    timeline.current = gsap
      .timeline()
      .to('.cta__icon', { x: SHIFT, color: palette.green, duration: 0.5, ease: 'power4.out' }, 0)
      .fromTo(chars, { scaleX: 1 }, { scaleX: 0.5, duration: 0.05, stagger: 0.02, ease: 'power2.out' }, 0.075)
      .to(chars, { scaleX: 1, duration: 0.5, stagger: 0.02, ease: 'elastic.out(1, 0.5)' }, 0.125)
      .to(chars, { x: SHIFT, color: palette.green, duration: 0.5, stagger: 0.02, ease: 'elastic.out(1, 0.5)' }, 0.075)
  })

  const leave = contextSafe(() => {
    const chars = split.current?.chars
    if (!chars) return
    timeline.current?.kill()
    timeline.current = gsap
      .timeline()
      .to('.cta__icon', { x: 0, color: palette.grey, duration: 0.5, ease: 'power4.out' }, 0)
      .to(chars, { x: 0, scaleX: 1, color: palette.grey, duration: 0.5, stagger: 0.01, ease: 'power3.out' }, 0.05)
  })

  return { scope, enter, leave }
}
