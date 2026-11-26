import { CanvasTexture } from 'three'
import { fonts } from '../config/theme'
import type { Scribble } from '../content/scene'
import { hashString, seededRandom } from '../lib/random'

/** Texture pixels per em. */
const EM = 140
const PADDING = 0.3
const TRACKING = 0.04
const LINE_HEIGHT = 0.98
const ARROW_LENGTH = 1.1

export interface ScribbleTexture {
  texture: CanvasTexture
  /** Size in em; multiply by the font size in px to get world size. */
  width: number
  height: number
}

function drawArrow(ctx: CanvasRenderingContext2D, x: number, y: number, length: number, degrees: number) {
  const angle = (-degrees * Math.PI) / 180
  const endX = x + Math.cos(angle) * length
  const endY = y + Math.sin(angle) * length
  const bend = length * 0.12
  const midX = (x + endX) / 2 + Math.sin(angle) * bend
  const midY = (y + endY) / 2 - Math.cos(angle) * bend

  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.quadraticCurveTo(midX, midY, endX, endY)
  ctx.stroke()

  const direction = Math.atan2(endY - midY, endX - midX)
  const head = length * 0.32
  for (const side of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(endX, endY)
    ctx.lineTo(endX - Math.cos(direction + side * 0.6) * head, endY - Math.sin(direction + side * 0.6) * head)
    ctx.stroke()
  }
}

/** Hand-letters a scribble on a canvas: per-glyph wobble, thickened strokes, optional arrow. */
export function createScribbleTexture(variant: Pick<Scribble, 'lines' | 'arrow'>, color: string): ScribbleTexture {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  const random = seededRandom(hashString(variant.lines.map((l) => l.text).join('|')))
  const font = (size: number) => `${fonts.handWeight} ${size * EM}px ${fonts.hand}`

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
  const arrowRise = hasArrow ? Math.max(0, Math.sin(((variant.arrow ?? 0) * Math.PI) / 180) * arrowLength) : 0
  const rowWidths = lines.map((l, i) => l.width + (i === lines.length - 1 ? arrowLength * 1.25 : 0))
  const pad = PADDING * EM

  canvas.width = Math.ceil(Math.max(...rowWidths) + pad * 2)
  canvas.height = Math.ceil(lines.reduce((sum, l) => sum + l.size * EM * LINE_HEIGHT, 0) + pad * 2 + arrowRise)

  ctx.fillStyle = color
  ctx.strokeStyle = color
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'

  let top = pad + arrowRise
  lines.forEach((line, row) => {
    const lineHeight = line.size * EM * LINE_HEIGHT
    const baseline = top + lineHeight * 0.82
    let x = (canvas.width - rowWidths[row]) / 2
    ctx.font = font(line.size)
    ctx.lineWidth = line.size * EM * 0.02

    line.chars.forEach((char, i) => {
      const advance = line.advances[i]
      ctx.save()
      ctx.translate(x + advance / 2, baseline + (random() - 0.5) * line.size * EM * 0.06)
      ctx.rotate((random() - 0.5) * 0.12)
      ctx.fillText(char, -advance / 2, 0)
      ctx.strokeText(char, -advance / 2, 0)
      ctx.restore()
      x += advance + TRACKING * EM * line.size
    })

    if (hasArrow && row === lines.length - 1) {
      ctx.lineWidth = line.size * EM * 0.08
      drawArrow(ctx, x + arrowLength * 0.2, baseline - line.size * EM * 0.32, arrowLength, variant.arrow ?? 0)
    }
    top += lineHeight
  })

  const texture = new CanvasTexture(canvas)
  return { texture, width: canvas.width / EM, height: canvas.height / EM }
}
