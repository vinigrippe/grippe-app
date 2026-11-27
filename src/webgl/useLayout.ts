import { useThree } from '@react-three/fiber'
import { useMemo } from 'react'
import { MathUtils } from 'three'
import { getDevice, type Device } from '../config/theme'
import { FIGURE } from '../content/figure'
import { figure, scribbleFontScale, type FigurePlacement, type Placement } from '../content/scene'

export interface WorldPlacement {
  x: number
  y: number
  scale: number
  rotation: number
  hidden: boolean
}

export interface FigureLayout {
  /** Bottom-centre of the figure, in px from the viewport centre (y up). */
  x: number
  y: number
  /** Screen px per figure px. */
  unit: number
  rotation: number
}

export interface Layout {
  device: Device
  width: number
  height: number
  minSide: number
  figure: FigureLayout
  figureOpen: FigureLayout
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
  const toFigure = (p: FigurePlacement): FigureLayout => {
    const unit = Math.min(p.scale * minSide, ((p.maxWidth ?? Infinity) * width * FIGURE.height) / FIGURE.width) / FIGURE.height
    return {
      x: p.x * width,
      y: -height / 2 - p.sink * FIGURE.height * unit,
      unit,
      rotation: MathUtils.degToRad(p.rotate ?? 0),
    }
  }

  return {
    device,
    width,
    height,
    minSide,
    figure: toFigure(figure.placement[device]),
    figureOpen: toFigure(figure.openPlacement[device]),
    fontPx: scribbleFontScale[device] * minSide,
    toWorld,
  }
}

export function useLayout() {
  const width = useThree((s) => s.size.width)
  const height = useThree((s) => s.size.height)
  return useMemo(() => computeLayout(width, height), [width, height])
}
