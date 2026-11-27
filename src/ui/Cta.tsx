import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { useRef, useState } from 'react'
import type { ProfileLink } from '../content/profile'
import { useCharHover } from './useCharHover'

export function CtaLink({ href, label, download }: ProfileLink & { download?: boolean }) {
  const { scope, enter, leave } = useCharHover<HTMLAnchorElement>()

  return (
    <a
      ref={scope}
      className="cta"
      href={href}
      download={download || undefined}
      target={download ? undefined : '_blank'}
      rel={download ? undefined : 'noopener noreferrer'}
      onMouseEnter={enter}
      onMouseLeave={leave}
      onFocus={enter}
      onBlur={leave}
    >
      <span className="cta__icon" aria-hidden="true">
        →
      </span>
      <span className="cta__label">{label}</span>
    </a>
  )
}

/** Copies `content` to the clipboard and pops a "Copied!" tooltip. */
export function CtaCopy({ label, content }: { label: string; content: string }) {
  const { scope, enter, leave } = useCharHover<HTMLButtonElement>()
  const tooltip = useRef<SplitText | null>(null)
  const [copied, setCopied] = useState(false)

  const { contextSafe } = useGSAP(
    () => {
      const el = scope.current?.querySelector('.cta__tooltip')
      if (!el) return
      tooltip.current = SplitText.create(el, { type: 'chars' })
      gsap.set(tooltip.current.chars, { yPercent: 110 })
    },
    { scope },
  )

  const copy = contextSafe(() => {
    navigator.clipboard?.writeText(content).catch(() => undefined)
    setCopied(true)
    const chars = tooltip.current?.chars
    if (!chars) return
    gsap
      .timeline({ onComplete: () => setCopied(false) })
      .fromTo(chars, { yPercent: 110 }, { yPercent: 0, duration: 0.75, stagger: 0.02, ease: 'elastic.out(1, 0.75)' })
      .to(chars, { yPercent: 110, duration: 0.5, stagger: 0.02, ease: 'expo.in' }, 0.9)
  })

  return (
    <button
      ref={scope}
      type="button"
      className="cta"
      onClick={copy}
      onMouseEnter={enter}
      onMouseLeave={leave}
      onFocus={enter}
      onBlur={leave}
    >
      <span className="cta__icon" aria-hidden="true">
        →
      </span>
      <span className="cta__label">{label}</span>
      <span className="cta__tooltip" aria-hidden="true">
        Copied!
      </span>
      <span className="sr-only" role="status">
        {copied ? 'Email copied to clipboard' : ''}
      </span>
    </button>
  )
}
