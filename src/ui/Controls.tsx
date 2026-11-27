import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useEffect, useRef } from 'react'
import { PressHint } from '../art/PressHint'
import { controls } from '../content/scene'
import { useUi } from '../store/ui'

export const PANEL_ID = 'about-panel'
/** Far enough below the fold to clear the controls' bottom offset and shadow. */
const HIDDEN_OFFSET = 200

function RetroButton({ lines, cross = false }: { lines: string[]; cross?: boolean }) {
  return (
    <span className="retro-button">
      {cross && (
        <svg className="retro-button__icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <path d="M3 3 L13 13 M13 3 L3 13" />
        </svg>
      )}
      <span className="retro-button__label">
        {lines.map((line) => (
          <span key={line}>{line}</span>
        ))}
      </span>
    </span>
  )
}

/** The window-style button that expands the details, its close twin, and the "PRESS?" hint. */
export function Controls() {
  const ready = useUi((s) => s.ready)
  const panelOpen = useUi((s) => s.panelOpen)
  const openPanel = useUi((s) => s.openPanel)
  const closePanel = useUi((s) => s.closePanel)
  const scope = useRef<HTMLDivElement>(null)
  const openButton = useRef<HTMLButtonElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const hasOpened = useRef(false)

  useGSAP(
    () => {
      if (!ready) {
        gsap.set('.control', { yPercent: HIDDEN_OFFSET })
        return
      }
      const shown = panelOpen ? '.control--close' : '.control--open, .control--press'
      const hidden = panelOpen ? '.control--open, .control--press' : '.control--close'
      gsap.to(hidden, { yPercent: HIDDEN_OFFSET, duration: 0.45, ease: 'power3.in', overwrite: 'auto' })
      gsap.to(shown, {
        yPercent: 0,
        duration: 1.1,
        delay: 0.3,
        stagger: 0.1,
        ease: 'elastic.out(1, 0.7)',
        overwrite: 'auto',
      })
    },
    { scope, dependencies: [ready, panelOpen] },
  )

  useEffect(() => {
    if (panelOpen) hasOpened.current = true
    if (!hasOpened.current) return
    ;(panelOpen ? closeButton : openButton).current?.focus({ preventScroll: true })
  }, [panelOpen])

  return (
    <div ref={scope} className="controls">
      <button type="button" className="control control--press" onClick={openPanel} tabIndex={-1} aria-hidden="true" inert={panelOpen}>
        <PressHint label={controls.pressHint} />
      </button>
      <button
        ref={openButton}
        type="button"
        className="control control--open"
        onClick={openPanel}
        aria-label={controls.openLabel}
        aria-expanded={panelOpen}
        aria-controls={PANEL_ID}
        inert={panelOpen}
      >
        <RetroButton lines={controls.openSign} />
      </button>
      <button
        ref={closeButton}
        type="button"
        className="control control--close"
        onClick={closePanel}
        aria-label={controls.closeLabel}
        aria-controls={PANEL_ID}
        inert={!panelOpen}
      >
        <RetroButton lines={controls.closeSign} cross />
      </button>
    </div>
  )
}
