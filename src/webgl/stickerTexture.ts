import { CanvasTexture } from 'three'

export interface StickerTexture {
  texture: CanvasTexture
  /** Texture size, including border and shadow room, in the units `width` was given in. */
  width: number
  height: number
  /** Size of the image itself, in the same units. */
  contentWidth: number
  contentHeight: number
}

const RING_STEPS = 20
const SHADOW = 'rgba(10, 20, 70, 0.32)'

function canvas2d(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(width)
  canvas.height = Math.ceil(height)
  return [canvas, canvas.getContext('2d')!] as const
}

/**
 * Draws an image as a die-cut sticker: a white border following its silhouette and a soft drop shadow.
 * `width` is the size the sticker is shown at; `border` is in the same units.
 */
export function createStickerTexture(image: HTMLImageElement, width: number, border: number): StickerTexture {
  const w = image.naturalWidth
  const h = image.naturalHeight
  const texel = w / width
  const ring = border * texel
  const pad = ring * 3.5
  const [canvas, ctx] = canvas2d(w + pad * 2, h + pad * 2)

  if (border > 0) {
    const [silhouette, sctx] = canvas2d(w, h)
    sctx.drawImage(image, 0, 0)
    sctx.globalCompositeOperation = 'source-in'
    sctx.fillStyle = '#fff'
    sctx.fillRect(0, 0, w, h)

    const [outline, octx] = canvas2d(canvas.width, canvas.height)
    for (const radius of [ring, ring * 0.5]) {
      for (let i = 0; i < RING_STEPS; i++) {
        const angle = (i / RING_STEPS) * Math.PI * 2
        octx.drawImage(silhouette, pad + Math.cos(angle) * radius, pad + Math.sin(angle) * radius)
      }
    }
    octx.drawImage(silhouette, pad, pad)

    ctx.shadowColor = SHADOW
    ctx.shadowBlur = ring * 1.6
    ctx.shadowOffsetX = ring * 0.35
    ctx.shadowOffsetY = ring * 0.7
    ctx.drawImage(outline, 0, 0)
    ctx.shadowColor = 'transparent'
  }
  ctx.drawImage(image, pad, pad)

  const texture = new CanvasTexture(canvas)
  return { texture, width: canvas.width / texel, height: canvas.height / texel, contentWidth: width, contentHeight: h / texel }
}
