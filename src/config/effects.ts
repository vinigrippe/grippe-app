const reducedMotion =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const effects = {
  reducedMotion,
  /** How often the grain re-seeds. */
  grainFps: reducedMotion ? 0 : 12,
  grain: { blockPx: 2, amount: 0.03 },
  /** Wallpaper gradient banded to a few levels per channel with ordered dithering, like a 16-bit display. */
  dither: { blockPx: 2, levels: 26 },
  crt: {
    /** Darkening of every other scanline. */
    scanline: 0.07,
    scanlinePx: 3,
    vignette: 0.3,
    /** Colour fringing at the screen edges, in px. */
    aberrationPx: 1.5,
    /** Brightness of the slow refresh bar rolling down the screen. */
    roll: reducedMotion ? 0 : 0.035,
  },
  /** Idle sticker motion; 0 freezes the collage. */
  idle: reducedMotion ? 0 : 1,
} as const
