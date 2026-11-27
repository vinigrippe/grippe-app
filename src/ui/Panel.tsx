import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useEffect, useRef } from 'react'
import { isDesktopViewport } from '../config/theme'
import { profile } from '../content/profile'
import { controls } from '../content/scene'
import { useUi } from '../store/ui'
import { PANEL_ID } from './Controls'
import { CtaCopy, CtaLink } from './Cta'

function About() {
  return (
    <div className="about">
      <h2 className="title">
        {profile.about.greeting.map((line) => (
          <span key={line} className="about__line">
            {line}
          </span>
        ))}
      </h2>
      <div className="about__text text text--grey">
        {profile.about.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <div className="about__contact">
        <CtaCopy label={profile.email} content={profile.email} />
        {profile.links.map((link) => (
          <CtaLink key={link.href} {...link} />
        ))}
        <CtaLink {...profile.resume} download />
      </div>
    </div>
  )
}

function Skills() {
  return (
    <div className="skills">
      <h3 className="skills__title title">{profile.skills.title}</h3>
      <ul className="skills__list">
        {profile.skills.items.map((skill) => (
          <li key={skill.title} className="skill">
            <div className="skill__head">
              <span className="text">{skill.title}</span>
              <span className="skill__line" aria-hidden="true" />
              <span className="skill__tag text">{skill.tag}</span>
            </div>
            <p className="skill__description text text--grey">{skill.description}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Window-style title bar; minimise and maximise are just for show, the cross closes the panel. */
function TitleBar({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <div className="titlebar">
      <span className="titlebar__title">{title}</span>
      <span className="titlebar__buttons">
        <span className="titlebar__button" aria-hidden="true">
          <svg viewBox="0 0 16 16" focusable="false">
            <path d="M4 12 H11" />
          </svg>
        </span>
        <span className="titlebar__button" aria-hidden="true">
          <svg viewBox="0 0 16 16" focusable="false">
            <path d="M3.5 3.5 H12.5 V12.5 H3.5 Z M3.5 5 H12.5" />
          </svg>
        </span>
        <button type="button" className="titlebar__button" onClick={onClose} aria-label={controls.closeLabel}>
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path d="M4 4 L12 12 M12 4 L4 12" />
          </svg>
        </button>
      </span>
    </div>
  )
}

/** Details panel: an old-school window that slides in on a single press, elastic like the rest of the scene. */
export function Panel() {
  const open = useUi((s) => s.panelOpen)
  const close = useUi((s) => s.closePanel)
  const root = useRef<HTMLElement>(null)
  const hasOpened = useRef(false)

  useGSAP(
    () => {
      if (!open && !hasOpened.current) return
      hasOpened.current = true
      const desktop = isDesktopViewport()
      const off = desktop ? { xPercent: 105 } : { yPercent: 105 }
      const on = desktop ? { xPercent: 0 } : { yPercent: 0 }
      const columnsOff = desktop ? { x: '40vw', y: 0 } : { x: 0, y: '60vh' }

      if (open) {
        gsap
          .timeline()
          .set(root.current, { visibility: 'visible' })
          .fromTo('.panel__bg', off, { ...on, duration: 1.1, ease: 'elastic.out(0.9, 0.8)' }, 0)
          .fromTo('.panel__column', { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power3.out' }, 0.1)
          .fromTo(
            '.panel__column',
            { ...columnsOff, scaleX: 0.5, scaleY: 0.35 },
            { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 1.15, stagger: 0.035, ease: 'elastic.out(0.9, 0.75)' },
            0.05,
          )
      } else {
        gsap
          .timeline()
          .to('.panel__column', { opacity: 0, duration: 0.35, ease: 'power3.out' }, 0)
          .to('.panel__column', { ...columnsOff, scale: 0.5, duration: 0.6, ease: 'power3.in' }, 0)
          .to('.panel__bg', { ...off, duration: 0.55, ease: 'power3.in' }, 0.1)
          .set(root.current, { visibility: 'hidden' })
      }
    },
    { scope: root, dependencies: [open] },
  )

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, close])

  return (
    <section ref={root} id={PANEL_ID} className="panel" aria-label={`About ${profile.name}`} inert={!open}>
      <div className="panel__backdrop" onClick={close} aria-hidden="true" />
      <div className="panel__sheet">
        <div className="panel__bg">
          <TitleBar title={`About ${profile.name}`} onClose={close} />
        </div>
        <div className="panel__content">
          <div className="panel__column panel__column--about">
            <About />
          </div>
          <div className="panel__column panel__column--skills">
            <Skills />
          </div>
        </div>
      </div>
    </section>
  )
}
