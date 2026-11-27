import { useGSAP } from '@gsap/react'
import { useCursor } from '@react-three/drei'
import gsap from 'gsap'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Group } from 'three'
import type { Scribble as ScribbleData } from '../content/scene'
import { useUi } from '../store/ui'
import { createScribbleTexture } from './scribbleTexture'
import { Sprite } from './Sprite'
import type { Layout } from './useLayout'

/** Above every layer of the figure. */
const RENDER_ORDER = 100
/** In front of the figure's hit areas, so clicks reach the scribble first. */
const HIT_Z = 5

export function Scribble({ data, index, layout }: { data: ScribbleData; index: number; layout: Layout }) {
  const art = useMemo(() => createScribbleTexture(data), [data])
  const visible = useUi((s) => s.ready && !s.panelOpen)
  const cheer = useUi((s) => s.cheer)
  const group = useRef<Group>(null)
  const [hovered, setHovered] = useState(false)
  useCursor(hovered)

  useEffect(() => () => art.texture.dispose(), [art])

  const { contextSafe } = useGSAP(
    () => {
      const scale = group.current?.scale
      if (!scale) return
      if (visible) {
        gsap.to(scale, { x: 1, y: 1, z: 1, duration: 1.2, delay: 0.35 + index * 0.1, ease: 'elastic.out(1, 0.6)', overwrite: 'auto' })
      } else if (scale.x > 0) {
        gsap.to(scale, { x: 0, y: 0, z: 0, duration: 0.35, delay: index * 0.03, ease: 'back.in(2)', overwrite: 'auto' })
      }
    },
    { dependencies: [visible] },
  )

  const placement = layout.toWorld(data.placement[layout.device])

  const onClick = contextSafe(() => {
    if (data.action === 'cheer') cheer()
    const rotation = group.current?.rotation
    if (rotation) {
      gsap.fromTo(rotation, { z: placement.rotation - 0.1 }, { z: placement.rotation, duration: 0.9, ease: 'elastic.out(1.2, 0.3)' })
    }
  })

  if (placement.hidden) return null
  const fontPx = layout.fontPx * placement.scale
  const size: [number, number, number] = [art.width * fontPx, art.height * fontPx, 1]

  return (
    <group ref={group} scale={0} position={[placement.x, placement.y, HIT_Z]} rotation={[0, 0, placement.rotation]}>
      <Sprite texture={art.texture} renderOrder={RENDER_ORDER} scale={size} />
      {data.action && (
        <mesh
          scale={size}
          onClick={(event) => {
            event.stopPropagation()
            onClick()
          }}
          onPointerOver={(event) => {
            event.stopPropagation()
            setHovered(true)
          }}
          onPointerOut={() => setHovered(false)}
        >
          <planeGeometry />
          <meshBasicMaterial colorWrite={false} depthWrite={false} />
        </mesh>
      )}
    </group>
  )
}
