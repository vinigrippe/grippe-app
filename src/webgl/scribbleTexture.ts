import { CanvasTexture } from 'three'
import { fonts, palette } from '../config/theme'
import type { Scribble } from '../content/scene'
import { hashString, seededRandom } from '../lib/random'

/** Texture pixels per em. */
const EM = 140
const PADDING = 0.45
const TRACKING = 0.04
const LINE_HEIGHT = 0.98
const ARROW_LENGTH = 1.1
/** Stroke widths in em: the ink outline and the white die-cut border around it. */
const OUTLINE = 0.1
const BORDER = 0.24
const SHADOW = 'rgba(10, 20, 70, 0.35)'

export interface ScribbleTexture {
  texture: CanvasTexture
  /** Size in em; multiply by the font size in px to get world size. */
  width: number
  height: number
}

interface Glyph {
  char: string
  x: number
  y: number
  rotation: number
  size: number
  advance: number
}

interface Arrow {
  x: number
  y: number
  length: number
  degrees: number
  width: number
}

function drawArrow(ctx: CanvasRenderingContext2D, { x, y, length, degrees }: Arrow) {
  const angle = (-degrees * Math.PI) / 180
  const endX = x + Math.cos(angle) * length
  const endY = y + Math.sin(angle) * length
  const bend = length * 0.12
  const midX = (x + endX) / 2 + Math.sin(angle) * bend
  const midY = (y + endY) / 2 - Math.cos(angle) * bend

  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.quadraticCurveTo(midX, midY, endX, endY)
  const direction = Math.atan2(endY - midY, endX - midX)
  const head = length * 0.32
  for (const side of [-1, 1]) {
    ctx.moveTo(endX, endY)
    ctx.lineTo(endX - Math.cos(direction + side * 0.6) * head, endY - Math.sin(direction + side * 0.6) * head)
  }
  ctx.stroke()
}

const font = (size: number) => `${fonts.handWeight} ${size * EM}px ${fonts.hand}`

/** Hand-lettered WordArt: per-glyph wobble, gradient fill, ink outline, white die-cut border and a drop shadow. */
export function createScribbleTexture(variant: Pick<Scribble, 'lines' | 'arrow'>): ScribbleTexture {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  const random = seededRandom(hashString(variant.lines.map((l) => l.text).join('|')))

  const lines = variant.lines.map((line) => {
    const size = line.size ?? 1
    ctx.font = font(size)
    const chars = [...line.text]
    const advances = chars.map((c) => ctx.measureText(c).width)
    const width = advances.reduce((sum, w) => sum + w, 0) + TRACKING * EM * size * (chars.length - 1)
    return { size, chars, advances, width }
  })

  const last = lines[lines.length - 1]
  const hasArrow = variant.arrow !== undefined
  const arrowLength = hasArrow ? ARROW_LENGTH * last.size * EM : 0
  const arrowSine = Math.sin(((variant.arrow ?? 0) * Math.PI) / 180) * arrowLength
  const arrowRise = Math.max(0, arrowSine)
  const arrowDrop = Math.max(0, -arrowSine - last.size * EM * 0.5)
  const rowWidths = lines.map((l, i) => l.width + (i === lines.length - 1 ? arrowLength * 1.25 : 0))
  const pad = PADDING * EM

  canvas.width = Math.ceil(Math.max(...rowWidths) + pad * 2)
  canvas.height = Math.ceil(lines.reduce((sum, l) => sum + l.size * EM * LINE_HEIGHT, 0) + pad * 2 + arrowRise + arrowDrop)

  // Lay every glyph out once so each paint pass lands on the same wobble.
  const glyphs: Glyph[] = []
  let arrow: Arrow | null = null
  let top = pad + arrowRise
  lines.forEach((line, row) => {
    const lineHeight = line.size * EM * LINE_HEIGHT
    const baseline = top + lineHeight * 0.82
    let x = (canvas.width - rowWidths[row]) / 2
    line.chars.forEach((char, i) => {
      const advance = line.advances[i]
      glyphs.push({
        char,
        x: x + advance / 2,
        y: baseline + (random() - 0.5) * line.size * EM * 0.06,
        rotation: (random() - 0.5) * 0.12,
        size: line.size,
        advance,
      })
      x += advance + TRACKING * EM * line.size
    })
    if (hasArrow && row === lines.length - 1) {
      arrow = {
        x: x + arrowLength * 0.2,
        y: baseline - line.size * EM * 0.32,
        length: arrowLength,
        degrees: variant.arrow ?? 0,
        width: line.size * EM * 0.08,
      }
    }
    top += lineHeight
  })

  const paint = (target: CanvasRenderingContext2D, extra: number, style: (glyph: Glyph | null) => string | CanvasGradient, fill: boolean) => {
    target.lineJoin = 'round'
    target.lineCap = 'round'
    for (const glyph of glyphs) {
      target.save()
      target.translate(glyph.x, glyph.y)
      target.rotate(glyph.rotation)
      target.font = font(glyph.size)
      target.lineWidth = glyph.size * EM * extra
      target.strokeStyle = target.fillStyle = style(glyph)
      if (extra > 0) target.strokeText(glyph.char, -glyph.advance / 2, 0)
      if (fill) target.fillText(glyph.char, -glyph.advance / 2, 0)
      target.restore()
    }
    if (arrow) {
      target.lineWidth = arrow.width + last.size * EM * extra
      target.strokeStyle = style(null)
      drawArrow(target, arrow)
    }
  }

  // Die-cut border on its own layer, so the shadow is cast once rather than per glyph.
  const border = document.createElement('canvas')
  border.width = canvas.width
  border.height = canvas.height
  paint(border.getContext('2d')!, OUTLINE + BORDER, () => palette.white, true)
  ctx.shadowColor = SHADOW
  ctx.shadowBlur = EM * 0.08
  ctx.shadowOffsetX = EM * 0.03
  ctx.shadowOffsetY = EM * 0.06
  ctx.drawImage(border, 0, 0)
  ctx.shadowColor = 'transparent'

  paint(ctx, OUTLINE, () => palette.wordInk, true)
  paint(
    ctx,
    0,
    (glyph) => {
      const size = (glyph?.size ?? last.size) * EM
      const y = glyph ? 0 : (arrow?.y ?? 0)
      const gradient = ctx.createLinearGradient(0, y - size * 0.72, 0, y + size * 0.04)
      gradient.addColorStop(0, palette.wordTop)
      gradient.addColorStop(1, palette.wordBottom)
      return gradient
    },
    true,
  )

  const texture = new CanvasTexture(canvas)
  return { texture, width: canvas.width / EM, height: canvas.height / EM }
}
