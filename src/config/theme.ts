/** Early-2000s desktop: sky wallpaper, classic window chrome, WordArt lettering. */
export const palette = {
  skyTop: '#2a74e0',
  skyBottom: '#c6e9ff',
  black: '#0a0a0a',
  white: '#ffffff',
  /** Window face and its bevel shades. */
  silver: '#c0c0c0',
  silverLight: '#dfdfdf',
  silverDark: '#808080',
  /** Title bar gradient. */
  navy: '#000080',
  titleBlue: '#1084d0',
  grey: '#4a4a4a',
  link: '#0000ee',
  hot: '#e3262e',
  ok: '#0a8a32',
  /** WordArt fill gradient and outline. */
  wordTop: '#fff35c',
  wordBottom: '#ff7a00',
  wordInk: '#14206e',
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
