import type { Device } from '../config/theme'

/** Position in fractions of the viewport, from its centre (y up). */
export interface Placement {
  x: number
  y: number
  scale?: number
  /** Degrees. */
  rotate?: number
  hidden?: boolean
}

export type Responsive<T> = Record<Device, T>

export interface ScribbleLine {
  text: string
  /** Relative to the scribble's base font size. */
  size?: number
}

export interface Scribble {
  id: string
  lines: ScribbleLine[]
  /** Hand-drawn arrow after the last line, angle in degrees (0 = right, 90 = up). */
  arrow?: number
  /** What clicking the scribble does. */
  action?: 'cheer'
  placement: Responsive<Placement>
}

export const head = {
  /** `scale` is the head size relative to min(viewport width, height). */
  placement: {
    desktop: { x: 0, y: -0.03, scale: 0.74, rotate: -5 },
    tablet: { x: 0, y: -0.02, scale: 0.7, rotate: -5 },
    mobile: { x: 0.02, y: 0, scale: 1.18, rotate: -5 },
  } satisfies Responsive<Placement>,
  /** Where the head goes while the details panel is open. */
  openPlacement: {
    desktop: { x: -0.32, y: 0.07, scale: 0.58, rotate: 4 },
    tablet: { x: -0.3, y: 0, scale: 0.55, rotate: 4 },
    mobile: { x: 0, y: 0.34, scale: 0.6, rotate: 4 },
  } satisfies Responsive<Placement>,
  /** How long the happy face lasts after clicking the name, in seconds. */
  cheerDuration: 1.6,
}

/** Base scribble font size, relative to min(viewport width, height). */
export const scribbleFontScale: Responsive<number> = { desktop: 0.075, tablet: 0.08, mobile: 0.1 }

export const scribbles: Scribble[] = [
  {
    id: 'name',
    lines: [{ text: 'WHO AM I?', size: 0.4 }, { text: 'VINI' }, { text: 'GRIPPE' }],
    action: 'cheer',
    placement: {
      desktop: { x: -0.3, y: 0.27, rotate: -5 },
      tablet: { x: -0.28, y: 0.32, scale: 0.85, rotate: -5 },
      mobile: { x: -0.22, y: 0.37, scale: 0.8, rotate: -5 },
    },
  },
  {
    id: 'role',
    lines: [{ text: '(EX-CHEMICAL)', size: 0.4 }, { text: 'SOFTWARE' }, { text: 'ENGINEER' }],
    placement: {
      desktop: { x: 0.3, y: 0.28, scale: 0.85, rotate: 4 },
      tablet: { x: 0.28, y: 0.33, scale: 0.72, rotate: 4 },
      mobile: { x: 0.22, y: 0.26, scale: 0.62, rotate: 4 },
    },
  },
  {
    id: 'me',
    lines: [{ text: 'ME' }],
    arrow: 0,
    placement: {
      desktop: { x: -0.18, y: -0.2, scale: 0.55, rotate: -8 },
      tablet: { x: -0.24, y: -0.18, scale: 0.5, rotate: -8 },
      mobile: { x: -0.3, y: -0.2, scale: 0.45, rotate: -8 },
    },
  },
  {
    id: 'location',
    lines: [{ text: 'BASED IN', size: 0.6 }, { text: 'DUBLIN' }],
    placement: {
      desktop: { x: 0.25, y: -0.1, scale: 0.5, rotate: 6 },
      tablet: { x: 0.3, y: -0.12, scale: 0.45, rotate: 6 },
      mobile: { x: -0.2, y: -0.3, scale: 0.42, rotate: 6 },
    },
  },
]

/** Copy for the DOM controls drawn over the scene. */
export const controls = {
  openSign: ['ABOUT', '& STUFF'],
  closeSign: ['CLOSE'],
  pressHint: 'PRESS?',
  openLabel: 'About me and stuff',
  closeLabel: 'Close',
}
