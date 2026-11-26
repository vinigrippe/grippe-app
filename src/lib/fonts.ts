import { fonts } from '../config/theme'

/** Resolves once the fonts used to paint canvas textures are available. */
export const fontsReady: Promise<void> = Promise.all([
  document.fonts.load(`${fonts.handWeight} 100px "${fonts.handFamily}"`),
  document.fonts.load(`400 16px "${fonts.uiFamily}"`),
]).then(() => undefined)
