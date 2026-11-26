export const palette = {
  green: '#22e06b',
  black: '#0d0d0d',
  white: '#ffffff',
  grey: '#b4b4b4',
  greyDark: '#3a3a3a',
  /** Faint ink that sits back into the green background. */
  greenDark: '#06481f',
} as const

export const fonts = {
  handFamily: 'Shantell Sans',
  handWeight: 600,
  uiFamily: 'Shantell Sans',
  hand: '"Shantell Sans", "Comic Sans MS", cursive',
  ui: '"Shantell Sans", "Comic Sans MS", cursive',
} as const

export const breakpoints = { tablet: 768, desktop: 1024 } as const

export type Device = 'mobile' | 'tablet' | 'desktop'

export const getDevice = (width: number): Device =>
  width < breakpoints.tablet ? 'mobile' : width < breakpoints.desktop ? 'tablet' : 'desktop'

export const isDesktopViewport = () => window.innerWidth >= breakpoints.desktop

export function applyThemeVariables(root: HTMLElement = document.documentElement) {
  Object.entries(palette).forEach(([name, value]) => {
    root.style.setProperty(`--color-${name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`, value)
  })
  root.style.setProperty('--font-hand', fonts.hand)
  root.style.setProperty('--font-hand-weight', String(fonts.handWeight))
  root.style.setProperty('--font-ui', fonts.ui)
}
