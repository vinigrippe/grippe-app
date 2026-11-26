const reducedMotion =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const effects = {
  reducedMotion,
  /** Frame rate of the hand-drawn "line boil" (jitter + grain re-seed). */
  boilFps: reducedMotion ? 0 : 8,
  /** UV distortion applied to the whole frame, re-seeded at boilFps. */
  jitter: { amplitude: reducedMotion ? 0 : 0.0024, frequency: 9 },
  grain: { blockPx: 3, amount: 0.035 },
} as const
