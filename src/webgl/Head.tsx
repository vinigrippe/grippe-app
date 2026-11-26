import { useGSAP } from '@gsap/react'
import { useCursor, useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import { useEffect, useEffectEvent, useMemo, useRef, useState, type RefObject } from 'react'
import { MathUtils, Vector2, type Group, type Mesh } from 'three'
import { EYES, HEAD_UNITS, headArt, PUPIL_TRAVEL, type HeadLayerName } from '../art/head'
import { layerDataUrl, type Box } from '../art/ink'
import { head as headContent } from '../content/scene'
import { useUi } from '../store/ui'
import { Sprite } from './Sprite'
import type { Layout } from './useLayout'

type Mouth = 'mouthSmirk' | 'mouthGrin' | 'mouthSmile' | 'mouthOpen'
type Eyes = 'eyesOpen' | 'eyesClosed' | 'eyesHappy'

const HEAD_CENTER = HEAD_UNITS / 2
const EYES_CENTER = { x: (EYES.left.x + EYES.right.x) / 2, y: (EYES.left.y + EYES.right.y) / 2 }

/** Centre and size of a layer box, in px relative to the head centre (y up). */
function boxTransform(box: Box, unit: number) {
  return {
    x: (box.x + box.w / 2 - HEAD_CENTER) * unit,
    y: -(box.y + box.h / 2 - HEAD_CENTER) * unit,
    w: box.w * unit,
    h: box.h * unit,
  }
}

/** Bottom to top. */
const DRAW_ORDER: HeadLayerName[] = [
  'base',
  'eyesOpen',
  'eyesClosed',
  'eyesHappy',
  'pupils',
  'brows',
  'mouthSmirk',
  'mouthGrin',
  'mouthSmile',
  'mouthOpen',
  'mustache',
]

export function Head({ layout, density }: { layout: Layout; density: number }) {
  const urls = useMemo(
    () =>
      Object.fromEntries(Object.entries(headArt).map(([name, art]) => [name, layerDataUrl(art, density)])) as Record<
        HeadLayerName,
        string
      >,
    [density],
  )
  const textures = useTexture(urls)
  const panelOpen = useUi((s) => s.panelOpen)
  const cheers = useUi((s) => s.cheers)

  const [hovered, setHovered] = useState(false)
  const [pressed, setPressed] = useState(false)
  const [cheering, setCheering] = useState(false)
  const [blinking, setBlinking] = useState(false)
  useCursor(hovered)

  const group = useRef<Group>(null)
  const pupils = useRef<Mesh>(null)
  const brows = useRef<Mesh>(null)
  const motion = useRef({ intro: 0, open: 0, squashX: 1, squashY: 1, brow: 0 })
  const follow = useRef(new Vector2())
  const look = useRef(new Vector2())

  const unit = layout.headSize / HEAD_UNITS
  const mouth: Mouth = pressed ? 'mouthOpen' : cheering ? 'mouthSmile' : hovered ? 'mouthGrin' : 'mouthSmirk'
  const eyes: Eyes = cheering ? 'eyesHappy' : blinking ? 'eyesClosed' : 'eyesOpen'
  const interactive = !panelOpen

  const visible: Partial<Record<HeadLayerName, boolean>> = {
    eyesOpen: eyes === 'eyesOpen',
    eyesClosed: eyes === 'eyesClosed',
    eyesHappy: eyes === 'eyesHappy',
    pupils: eyes === 'eyesOpen',
    mouthSmirk: mouth === 'mouthSmirk',
    mouthGrin: mouth === 'mouthGrin',
    mouthSmile: mouth === 'mouthSmile',
    mouthOpen: mouth === 'mouthOpen',
  }
  const refs: Partial<Record<HeadLayerName, RefObject<Mesh | null>>> = { pupils, brows }

  const { contextSafe } = useGSAP(() => {
    gsap.to(motion.current, { intro: 1, duration: 1.6, delay: 0.15, ease: 'elastic.out(1, 0.55)' })
  })

  useGSAP(
    () => {
      gsap.to(motion.current, { open: panelOpen ? 1 : 0, duration: 1.2, ease: 'elastic.out(0.9, 0.75)', overwrite: 'auto' })
    },
    { dependencies: [panelOpen] },
  )

  useGSAP(
    () => {
      gsap.to(motion.current, { brow: hovered || cheering ? 1 : 0, duration: 0.7, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' })
    },
    { dependencies: [hovered, cheering] },
  )

  const squash = contextSafe((x: number, y: number) => {
    gsap
      .timeline()
      .to(motion.current, { squashX: x, squashY: y, duration: 0.08, ease: 'power2.out' })
      .to(motion.current, { squashX: 1, squashY: 1, duration: 0.9, ease: 'elastic.out(1, 0.35)' })
  })

  const startCheer = useEffectEvent(() => {
    setCheering(true)
    squash(0.92, 1.1)
  })

  useEffect(() => {
    if (!cheers) return
    startCheer()
    const timer = window.setTimeout(() => setCheering(false), headContent.cheerDuration * 1000)
    return () => window.clearTimeout(timer)
  }, [cheers])

  useEffect(() => {
    if (panelOpen) setHovered(false)
  }, [panelOpen])

  useEffect(() => {
    let timer = 0
    const loop = (closed: boolean) => {
      setBlinking(closed)
      timer = window.setTimeout(() => loop(!closed), closed ? 130 : 1800 + Math.random() * 3600)
    }
    timer = window.setTimeout(() => loop(true), 2500)
    return () => window.clearTimeout(timer)
  }, [])

  const poke = contextSafe(() => {
    squash(1.14, 0.86)
    setPressed(true)
    gsap.delayedCall(0.7, () => setPressed(false))
  })

  useFrame((state) => {
    const g = group.current
    if (!g) return
    const m = motion.current
    const t = state.clock.elapsedTime
    const { head, headOpen } = layout

    follow.current.lerp({ x: state.pointer.x * 14, y: state.pointer.y * 10 }, 0.05)
    g.position.set(
      MathUtils.lerp(head.x, headOpen.x, m.open) + follow.current.x,
      MathUtils.lerp(head.y, headOpen.y, m.open) + follow.current.y + Math.sin(t * 1.3) * 6,
      0,
    )
    g.rotation.z = MathUtils.lerp(head.rotation, headOpen.rotation, m.open) + Math.sin(t * 0.9) * 0.02 - state.pointer.x * 0.04
    const scale = MathUtils.lerp(1, headOpen.scale / head.scale, m.open) * m.intro
    g.scale.set(scale * m.squashX, scale * m.squashY, 1)

    // Pupils look at the pointer, measured from the eyes in the head's rotated frame.
    const eyesX = g.position.x + (EYES_CENTER.x - HEAD_CENTER) * unit * scale
    const eyesY = g.position.y - (EYES_CENTER.y - HEAD_CENTER) * unit * scale
    const dx = state.pointer.x * (layout.width / 2) - eyesX
    const dy = state.pointer.y * (layout.height / 2) - eyesY
    const cos = Math.cos(-g.rotation.z)
    const sin = Math.sin(-g.rotation.z)
    const localX = dx * cos - dy * sin
    const localY = dx * sin + dy * cos
    const distance = Math.hypot(localX, localY) || 1
    const reach = Math.min(1, distance / (layout.headSize * 0.5)) * PUPIL_TRAVEL * unit
    look.current.lerp({ x: (localX / distance) * reach, y: (localY / distance) * reach }, 0.15)

    const eyesBox = boxTransform(headArt.pupils.box, unit)
    pupils.current?.position.set(eyesBox.x + look.current.x, eyesBox.y + look.current.y, 0)
    if (brows.current) brows.current.position.y = boxTransform(headArt.brows.box, unit).y + m.brow * 10 * unit
  })

  return (
    <group ref={group}>
      <mesh
        position={[(540 - HEAD_CENTER) * unit, -(600 - HEAD_CENTER) * unit, 0]}
        onPointerOver={() => interactive && setHovered(true)}
        onPointerOut={() => setHovered(false)}
        onClick={() => interactive && poke()}
      >
        <circleGeometry args={[320 * unit, 32]} />
        <meshBasicMaterial colorWrite={false} depthWrite={false} />
      </mesh>
      {DRAW_ORDER.map((name, order) => {
        const t = boxTransform(headArt[name].box, unit)
        return (
          <Sprite
            key={name}
            ref={refs[name]}
            texture={textures[name]}
            renderOrder={order + 1}
            visible={visible[name] ?? true}
            position={[t.x, t.y, 0]}
            scale={[t.w, t.h, 1]}
          />
        )
      })}
    </group>
  )
}
