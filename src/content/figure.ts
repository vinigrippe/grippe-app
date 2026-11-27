const images = import.meta.glob<string>('../assets/figure/*.webp', { eager: true, import: 'default' })

/** URL of an image in `assets/figure`, by file name without extension. */
export const figureImage = (name: string) => images[`../assets/figure/${name}.webp`]

/**
 * The figure is laid out in the pixel space of the reference collage it was cut from:
 * 1036×1171, origin top-left, y down.
 */
export const FIGURE = { width: 1036, height: 1171 } as const

export type StickerMotion =
  /** Gentle bob and sway (default). */
  | 'float'
  | 'spin'
  /** Jerky side-to-side marching. */
  | 'step'
  | 'twinkle'
  /** Vibrates every few seconds. */
  | 'buzz'
  | 'flicker'
  /** Wanders around as if someone is moving the mouse. */
  | 'drift'
  | 'orbit'
  /** Engine rumble. */
  | 'shake'

export interface Sticker {
  image: string
  /** Centre, in figure px. */
  x: number
  y: number
  /** Width in figure px, without the die-cut border; height follows the image. */
  width: number
  /** Degrees, counter-clockwise. */
  rotate?: number
  /** Stuck over the person rather than behind. */
  front?: boolean
  motion?: StickerMotion
  /** No die-cut border or shadow. */
  bare?: boolean
}

export const person = {
  image: 'person',
  /** Top-left corner and size in figure px; the cut-out runs to the bottom edge. */
  x: 186,
  y: 366,
  width: 629,
  height: 805,
  /** Hit areas in figure px: the head and the shoulders. */
  head: { x: 505, y: 570, r: 175 },
  body: { x: 200, y: 790, w: 615, h: 381 },
}

/** Width of the white die-cut border, in figure px. */
export const STICKER_BORDER = 6

const sparkle = (x: number, y: number, width: number): Sticker => ({ image: 'sparkle', x, y, width, motion: 'twinkle', bare: true })

/** Bottom to top within each layer. */
export const stickers: Sticker[] = [
  sparkle(298, 30, 26),
  sparkle(522, 97, 20),
  sparkle(112, 192, 22),
  sparkle(686, 210, 24),
  sparkle(845, 418, 20),
  sparkle(1012, 520, 24),
  { image: 'vhs', x: 75, y: 600, width: 58, rotate: 15 },
  { image: 'notepad', x: 222, y: 545, width: 270, rotate: 15 },
  { image: 'brain', x: 316, y: 500, width: 50 },
  { image: 'console-log', x: 230, y: 413, width: 162, rotate: 8 },
  { image: 'joystick', x: 110, y: 405, width: 66, rotate: 10 },
  { image: 'div', x: 217, y: 655, width: 80, rotate: 8 },
  { image: 'localhost', x: 108, y: 752, width: 140, rotate: -6 },
  { image: 'caterpillar', x: 343, y: 610, width: 44, rotate: 15 },
  { image: 'key-ctrl', x: 360, y: 668, width: 52, rotate: 10 },
  { image: 'cmd', x: 785, y: 522, width: 244, rotate: -14 },
  { image: 'braces', x: 682, y: 470, width: 50, rotate: 8 },
  { image: 'pager', x: 925, y: 615, width: 76, rotate: 12, motion: 'buzz' },
  { image: 'lightning', x: 670, y: 585, width: 34, rotate: -10, motion: 'flicker' },
  { image: 'key-c', x: 658, y: 668, width: 46, rotate: -10 },
  { image: 'cd', x: 397, y: 87, width: 120, motion: 'spin' },
  { image: 'dish', x: 628, y: 45, width: 76, rotate: 5 },
  { image: 'cursor', x: 320, y: 170, width: 30, rotate: 8, motion: 'drift' },
  { image: 'hello-world', x: 601, y: 150, width: 134, rotate: -5 },
  { image: 'mouse', x: 190, y: 212, width: 52, rotate: 12 },
  { image: 'rocket', x: 494, y: 228, width: 88, motion: 'shake' },
  { image: 'satellite', x: 807, y: 207, width: 76, rotate: -15, motion: 'orbit' },
  { image: 'monitor', x: 291, y: 297, width: 96, rotate: 8 },
  { image: 'keyboard', x: 690, y: 288, width: 90, rotate: -8 },
  { image: 'floppy', x: 468, y: 343, width: 62 },
  { image: 'lightbulb', x: 598, y: 370, width: 34, rotate: 5, motion: 'flicker' },
  { image: 'code-tag', x: 360, y: 398, width: 76, rotate: 4 },
  { image: 'ok-200', x: 780, y: 393, width: 98, rotate: -4 },
  { image: 'invader', x: 906, y: 417, width: 78, rotate: -6, motion: 'step' },
  { image: 'plug', x: 258, y: 822, width: 56, rotate: -10, front: true },
  { image: 'key-v', x: 139, y: 846, width: 48, rotate: 6, front: true },
  { image: 'pizza', x: 741, y: 817, width: 58, rotate: 10, front: true },
  { image: 'battery', x: 854, y: 853, width: 36, rotate: 12, front: true },
  { image: 'error-404', x: 150, y: 922, width: 182, rotate: -3, front: true },
  { image: 'please-wait', x: 840, y: 928, width: 202, rotate: 6, front: true },
  { image: 'git-commit', x: 125, y: 1009, width: 230, rotate: 4, front: true },
  { image: 'npm-run-dev', x: 876, y: 1004, width: 136, rotate: -3, front: true },
  { image: 'gear', x: 172, y: 1063, width: 70, motion: 'spin', front: true },
  { image: 'cd', x: 822, y: 1060, width: 64, motion: 'spin', front: true },
  { image: 'coffee', x: 190, y: 1128, width: 98, front: true },
  { image: 'laptop', x: 815, y: 1126, width: 102, front: true },
]
