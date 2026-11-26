import { useThree } from '@react-three/fiber'
import { useMemo } from 'react'
import { MathUtils } from 'three'
import { getDevice, type Device } from '../config/theme'
import { head, scribbleFontScale, type Placement } from '../content/scene'

export interface WorldPlacement {
  x: number
  y: number
  scale: number
  rotation: number
  hidden: boolean
}

export interface Layout {
  device: Device
  width: number
  height: number
  minSide: number
  /** Head size in px for the full 1000-unit drawing space. */
  headSize: number
  head: WorldPlacement
  headOpen: WorldPlacement
  /** Base scribble font size in px. */
  fontPx: number
  toWorld: (placement: Placement) => WorldPlacement
}

export function computeLayout(width: number, height: number): Layout {
  const device = getDevice(width)
  const minSide = Math.min(width, height)
  const toWorld = (p: Placement): WorldPlacement => ({
    x: p.x * width,
    y: p.y * height,
    scale: p.scale ?? 1,
    rotation: MathUtils.degToRad(p.rotate ?? 0),
    hidden: p.hidden ?? false,
  })
  const headPlacement = toWorld(head.placement[device])

  return {
    device,
    width,
    height,
    minSide,
    headSize: headPlacement.scale * minSide,
    head: headPlacement,
    headOpen: toWorld(head.openPlacement[device]),
    fontPx: scribbleFontScale[device] * minSide,
    toWorld,
  }
}

export function useLayout() {
  const width = useThree((s) => s.size.width)
  const height = useThree((s) => s.size.height)
  return useMemo(() => computeLayout(width, height), [width, height])
}
