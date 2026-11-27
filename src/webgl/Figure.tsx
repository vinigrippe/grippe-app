import { useGSAP } from '@gsap/react'
import { useCursor } from '@react-three/drei'
import { useFrame, useLoader, type ThreeEvent } from '@react-three/fiber'
import gsap from 'gsap'
import { useEffect, useEffectEvent, useMemo, useRef, useState, type RefObject } from 'react'
import { ImageLoader, MathUtils, Vector2, type Group, type Mesh, type MeshBasicMaterial } from 'three'
import { effects } from '../config/effects'
import { FIGURE, figureImage, person, STICKER_BORDER, stickers, type Sticker, type StickerMotion } from '../content/figure'
import { figure as figureContent } from '../content/scene'
import { useUi } from '../store/ui'
import { Sprite } from './Sprite'
import { createStickerTexture, type StickerTexture } from './stickerTexture'
import type { Layout } from './useLayout'

/** Figure px (y down) → px from the figure's bottom-centre (y up), the group's origin. */
const localX = (x: number) => x - FIGURE.width / 2
const localY = (y: number) => FIGURE.height - y

const IMAGE_NAMES = [...new Set([person.image, ...stickers.map((s) => s.image)])]
const IMAGE_URLS = IMAGE_NAMES.map(figureImage)
const FACE = person.head
const PERSON_ORDER = stickers.filter((s) => !s.front).length + 1
/** Draw order per sticker: the back layer counts up to the person, the front layer continues after it. */
const RENDER_ORDERS = (() => {
  let back = 0
  let front = PERSON_ORDER
  return stickers.map((s) => (s.front ? ++front : ++back))
})()
/** Stickers fly out from the face in this order; the furthest land last. */
const INTRO_DELAY = 0.45
const INTRO_SPREAD = 0.9 / 1000

interface ScatterTarget {
  /** Figure-local px, like the group's children. */
  x: number
  y: number
  /** Extra turn while away, in radians. */
  spin: number
}

/** Values the whole collage reacts to, written by the figure and read by every sticker. */
interface Shared {
  /** Pushes stickers away from the face (pokes). */
  burst: number
  /** Smaller push while the person is hovered. */
  swell: number
  /** Smoothed pointer, -1 to 1. */
  pointer: Vector2
  /** Where each sticker flies when the name is clicked, and until when (ms) they are away. */
  scatter: ScatterTarget[]
  scatterUntil: number
}

/**
 * Deals the stickers across the whole screen, one jittered grid cell each, skipping the
 * cells behind the person so none of them land out of sight.
 */
function scatterTargets(layout: Layout): ScatterTarget[] {
  const { width, height } = layout
  const { x: originX, y: originY, unit } = layout.figure
  const margin = 0.06
  const cells = Math.round(stickers.length * 1.6)
  const cols = Math.max(1, Math.round(Math.sqrt((cells * width) / height)))
  const rows = Math.ceil(cells / cols)
  const cellW = (width * (1 - margin * 2)) / cols
  const cellH = (height * (1 - margin * 2)) / rows
  const cutout = {
    left: originX + localX(person.x) * unit,
    right: originX + localX(person.x + person.width) * unit,
    top: originY + localY(person.y) * unit,
  }

  const free: { x: number; y: number }[] = []
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = width * (margin - 0.5) + (col + 0.5) * cellW
      const y = height * (margin - 0.5) + (row + 0.5) * cellH
      if (x < cutout.left || x > cutout.right || y > cutout.top) free.push({ x, y })
    }
  }
  for (let i = free.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[free[i], free[j]] = [free[j], free[i]]
  }

  return stickers.map((_, i) => {
    const cell = free[i % free.length]
    return {
      x: (cell.x + (Math.random() - 0.5) * cellW * 0.6 - originX) / unit,
      y: (cell.y + (Math.random() - 0.5) * cellH * 0.6 - originY) / unit,
      spin: (Math.random() - 0.5) * Math.PI * 2,
    }
  })
}

interface Wobble {
  x: number
  y: number
  rotation: number
  scale: number
  brightness: number
}

const hash = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453
  return x - Math.floor(x)
}

/** Idle offset of a sticker at time `t`: figure px (y down) and radians. */
function idleMotion(motion: StickerMotion, t: number): Wobble {
  const w: Wobble = { x: 0, y: Math.sin(t * 1.3) * 4, rotation: Math.sin(t * 0.9) * 0.04, scale: 1, brightness: 1 }
  switch (motion) {
    case 'spin':
      w.rotation = -t * 0.9
      break
    case 'step':
      w.x = Math.floor(t * 2) % 2 ? 6 : -6
      w.y = 0
      w.rotation = 0
      break
    case 'twinkle': {
      const s = Math.sin(t * 2.4) * 0.5 + 0.5
      w.scale = 0.45 + 0.55 * s * s
      w.rotation = t * 0.6
      break
    }
    case 'buzz':
      if (t % 3.2 < 0.5) {
        w.x = Math.sin(t * 95) * 2.5
        w.rotation += Math.sin(t * 80) * 0.08
      }
      break
    case 'flicker':
      if (hash(Math.floor(t * 9)) < 0.14) w.brightness = 0.55
      break
    case 'drift':
      w.x = Math.sin(t * 0.7) * 14 + Math.sin(t * 1.9) * 4
      w.y = Math.cos(t * 0.55) * 10
      w.scale = t % 4.5 < 0.18 ? 0.82 : 1
      break
    case 'orbit':
      w.x = Math.cos(t * 0.8) * 10
      w.y = Math.sin(t * 0.8) * 7
      w.rotation = Math.sin(t * 0.8) * 0.12
      break
    case 'shake': {
      // Lunges along its nose (up and to the right) with an engine rumble.
      const lunge = (Math.sin(t * 0.8) * 0.5 + 0.5) * 9
      w.x = lunge + Math.sin(t * 53) * 0.9
      w.y = -lunge + Math.cos(t * 41) * 0.9
      w.rotation = 0
      break
    }
  }
  const k = effects.idle
  return {
    x: w.x * k,
    y: w.y * k,
    rotation: w.rotation * k,
    scale: 1 + (w.scale - 1) * k,
    brightness: 1 + (w.brightness - 1) * k,
  }
}

interface StickerSpriteProps {
  index: number
  sticker: Sticker
  art: StickerTexture
  renderOrder: number
  shared: RefObject<Shared>
  interactive: boolean
  hovered: boolean
  onHover: (over: boolean) => void
}

function StickerSprite({ index, sticker, art, renderOrder, shared, interactive, hovered, onHover }: StickerSpriteProps) {
  const group = useRef<Group>(null)
  const sprite = useRef<Mesh>(null)
  const motion = useRef({ intro: 0, hover: 0, spin: 0, scatter: 0 })
  const [phase] = useState(() => Math.random() * 100)
  const cheers = useUi((s) => s.cheers)
  const distance = Math.hypot(sticker.x - FACE.x, sticker.y - FACE.y)
  const direction = sticker.front ? -1 : 1

  const { contextSafe } = useGSAP(() => {
    gsap.to(motion.current, { intro: 1, duration: 1.2, delay: INTRO_DELAY + distance * INTRO_SPREAD, ease: 'elastic.out(1, 0.65)' })
  })

  useGSAP(
    () => {
      gsap.to(motion.current, {
        hover: hovered ? 1 : 0,
        duration: hovered ? 0.8 : 0.4,
        ease: hovered ? 'elastic.out(1, 0.4)' : 'power3.out',
        overwrite: 'auto',
      })
    },
    { dependencies: [hovered] },
  )

  const spin = contextSafe(() => {
    gsap.fromTo(motion.current, { spin: 0 }, { spin: Math.PI * 2 * direction, duration: 1, ease: 'back.out(1.4)', overwrite: 'auto' })
  })

  const scatter = contextSafe(() => {
    gsap.killTweensOf(motion.current, 'scatter')
    gsap
      .timeline({ delay: distance * INTRO_SPREAD * 0.2 })
      .to(motion.current, { scatter: 1, duration: 0.8, ease: 'expo.out' })
      .to(motion.current, { scatter: 0, duration: figureContent.scatterReturn, ease: 'power2.inOut' }, '+=0.4')
  })

  const celebrate = useEffectEvent(scatter)

  useEffect(() => {
    if (cheers) celebrate()
  }, [cheers])

  useFrame((state) => {
    const g = group.current
    if (!g) return
    const m = motion.current
    const { burst, swell, pointer, scatter: targets } = shared.current
    const idle = idleMotion(sticker.motion ?? 'float', state.clock.elapsedTime + phase)
    const reach = m.intro * (1 + 0.14 * burst + 0.05 * swell)
    const depth = sticker.front ? 10 : -7
    const away = targets[index]

    g.position.set(
      MathUtils.lerp(localX(FACE.x + (sticker.x - FACE.x) * reach + idle.x + pointer.x * depth), away.x, m.scatter),
      MathUtils.lerp(localY(FACE.y + (sticker.y - FACE.y) * reach + idle.y - pointer.y * depth), away.y, m.scatter),
      renderOrder / 100,
    )
    g.rotation.z =
      MathUtils.degToRad(sticker.rotate ?? 0) + idle.rotation + m.spin + m.hover * 0.12 * direction + away.spin * m.scatter
    g.scale.setScalar(m.intro * (1 + m.hover * 0.2 + m.scatter * 0.15) * idle.scale)
    ;(sprite.current?.material as MeshBasicMaterial | undefined)?.color.setScalar(idle.brightness)
  })

  const over = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation()
    if (interactive) onHover(true)
  }
  const click = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation()
    if (interactive) spin()
  }

  return (
    <group ref={group} scale={0}>
      <Sprite ref={sprite} texture={art.texture} renderOrder={renderOrder} scale={[art.width, art.height, 1]} />
      <mesh scale={[art.contentWidth, art.contentHeight, 1]} onPointerOver={over} onPointerOut={() => onHover(false)} onClick={click}>
        <planeGeometry />
        <meshBasicMaterial colorWrite={false} depthWrite={false} />
      </mesh>
    </group>
  )
}

/** The photo cut-out with its stickers: behind and in front of the person, each with its own idle motion. */
export function Figure({ layout }: { layout: Layout }) {
  const images = useLoader(ImageLoader, IMAGE_URLS)
  const art = useMemo(() => {
    const byName = new Map(IMAGE_NAMES.map((name, i) => [name, images[i]]))
    return {
      person: createStickerTexture(byName.get(person.image)!, person.width, STICKER_BORDER),
      stickers: stickers.map((s) => createStickerTexture(byName.get(s.image)!, s.width, s.bare ? 0 : STICKER_BORDER)),
    }
  }, [images])

  useEffect(
    () => () => {
      art.person.texture.dispose()
      art.stickers.forEach((s) => s.texture.dispose())
    },
    [art],
  )

  const panelOpen = useUi((s) => s.panelOpen)
  const cheers = useUi((s) => s.cheers)
  const [hovered, setHovered] = useState<number | 'person' | null>(null)
  useCursor(hovered !== null)
  const interactive = !panelOpen

  const group = useRef<Group>(null)
  const body = useRef<Group>(null)
  const motion = useRef({ intro: 0, open: 0, squashX: 1, squashY: 1 })
  const shared = useRef<Shared>({
    burst: 0,
    swell: 0,
    pointer: new Vector2(),
    scatter: stickers.map(() => ({ x: 0, y: 0, spin: 0 })),
    scatterUntil: 0,
  })

  const { contextSafe } = useGSAP(() => {
    gsap.to(motion.current, { intro: 1, duration: 1.4, delay: 0.1, ease: 'elastic.out(1, 0.6)' })
  })

  useGSAP(
    () => {
      gsap.to(motion.current, { open: panelOpen ? 1 : 0, duration: 1.2, ease: 'elastic.out(0.9, 0.75)', overwrite: 'auto' })
    },
    { dependencies: [panelOpen] },
  )

  useGSAP(
    () => {
      gsap.to(shared.current, { swell: hovered === 'person' ? 1 : 0, duration: 0.8, ease: 'elastic.out(1, 0.5)', overwrite: 'auto' })
    },
    { dependencies: [hovered] },
  )

  const squash = contextSafe((x: number, y: number) => {
    gsap
      .timeline()
      .to(motion.current, { squashX: x, squashY: y, duration: 0.08, ease: 'power2.out' })
      .to(motion.current, { squashX: 1, squashY: 1, duration: 0.9, ease: 'elastic.out(1, 0.35)' })
  })

  const burst = contextSafe((amount: number) => {
    gsap.killTweensOf(shared.current, 'burst')
    gsap
      .timeline()
      .to(shared.current, { burst: amount, duration: 0.15, ease: 'power2.out' })
      .to(shared.current, { burst: 0, duration: 1.2, ease: 'elastic.out(1, 0.4)' })
  })

  // The stickers run their own flight; here we only deal them new spots, unless they are still out.
  const celebrate = useEffectEvent(() => {
    const now = performance.now()
    if (now > shared.current.scatterUntil) shared.current.scatter = scatterTargets(layout)
    shared.current.scatterUntil = now + (figureContent.scatterReturn + 1.4) * 1000
    squash(0.94, 1.08)
  })

  useEffect(() => {
    if (cheers) celebrate()
  }, [cheers])

  useEffect(() => {
    if (panelOpen) setHovered(null)
  }, [panelOpen])

  const poke = () => {
    squash(1.07, 0.92)
    burst(0.7)
  }

  useFrame((state) => {
    const g = group.current
    if (!g) return
    const m = motion.current
    const t = state.clock.elapsedTime
    const { figure: rest, figureOpen: open } = layout
    const pointer = shared.current.pointer.lerp(state.pointer, 0.05)

    const unit = MathUtils.lerp(rest.unit, open.unit, m.open) * m.intro
    g.position.set(MathUtils.lerp(rest.x, open.x, m.open) + pointer.x * 12, MathUtils.lerp(rest.y, open.y, m.open), 0)
    g.rotation.z = MathUtils.lerp(rest.rotation, open.rotation, m.open) - pointer.x * 0.02 + Math.sin(t * 0.8) * 0.006 * effects.idle
    g.scale.set(unit * m.squashX, unit * m.squashY, 1)
    if (body.current) body.current.scale.y = 1 + Math.sin(t * 1.5) * 0.005 * effects.idle
  })

  const personHandlers = {
    onPointerOver: (event: ThreeEvent<PointerEvent>) => {
      event.stopPropagation()
      if (interactive) setHovered('person')
    },
    onPointerOut: () => setHovered((h) => (h === 'person' ? null : h)),
    onClick: (event: ThreeEvent<MouseEvent>) => {
      event.stopPropagation()
      if (interactive) poke()
    },
  }
  const personZ = PERSON_ORDER / 100

  return (
    <group ref={group} scale={0}>
      {stickers.map((sticker, index) => (
        <StickerSprite
          key={index}
          index={index}
          sticker={sticker}
          art={art.stickers[index]}
          renderOrder={RENDER_ORDERS[index]}
          shared={shared}
          interactive={interactive}
          hovered={hovered === index}
          onHover={(over) => setHovered((h) => (over ? index : h === index ? null : h))}
        />
      ))}
      <group ref={body}>
        <Sprite
          texture={art.person.texture}
          renderOrder={PERSON_ORDER}
          position={[localX(person.x + person.width / 2), localY(person.y + person.height / 2), personZ]}
          scale={[art.person.width, art.person.height, 1]}
        />
      </group>
      <mesh position={[localX(FACE.x), localY(FACE.y), personZ]} {...personHandlers}>
        <circleGeometry args={[FACE.r, 32]} />
        <meshBasicMaterial colorWrite={false} depthWrite={false} />
      </mesh>
      <mesh
        position={[localX(person.body.x + person.body.w / 2), localY(person.body.y + person.body.h / 2), personZ]}
        scale={[person.body.w, person.body.h, 1]}
        {...personHandlers}
      >
        <planeGeometry />
        <meshBasicMaterial colorWrite={false} depthWrite={false} />
      </mesh>
    </group>
  )
}
