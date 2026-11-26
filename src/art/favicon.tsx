import { palette } from '../config/theme'
import { HEAD_PORTRAIT_BOX, headArt, RESTING_FACE } from './head'
import { InkSvg, svgDataUrl } from './ink'

/** Uses the character's resting face, on the brand green, as the favicon. */
export function applyFavicon() {
  const box = HEAD_PORTRAIT_BOX
  const href = svgDataUrl(
    <InkSvg box={box} density={0.08}>
      <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={box.w * 0.22} fill={palette.green} />
      {RESTING_FACE.map((name) => (
        <g key={name}>{headArt[name].element}</g>
      ))}
    </InkSvg>,
  )
  const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]') ?? document.head.appendChild(document.createElement('link'))
  link.rel = 'icon'
  link.type = 'image/svg+xml'
  link.href = href
}
