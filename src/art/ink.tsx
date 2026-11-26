import type { ReactElement, ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

export interface Box {
  x: number
  y: number
  w: number
  h: number
}

export interface ArtLayer {
  /** Region of the drawing's coordinate space that this layer covers. */
  box: Box
  element: ReactElement
}

interface InkSvgProps {
  box: Box
  density: number
  /** Strength of the marker-edge wobble. */
  roughness?: number
  children: ReactNode
}

/** Wraps drawing paths in an SVG whose filter gives strokes uneven, inky edges. */
export function InkSvg({ box, density, roughness = 1, children }: InkSvgProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={Math.round(box.w * density)}
      height={Math.round(box.h * density)}
      viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
    >
      <defs>
        <filter id="ink" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves={2} seed={4} result="warp" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="warp"
            scale={6 * roughness}
            xChannelSelector="R"
            yChannelSelector="G"
            result="warped"
          />
          <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves={1} seed={9} result="fuzz" />
          <feDisplacementMap in="warped" in2="fuzz" scale={2.5 * roughness} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
      <g filter="url(#ink)" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </g>
    </svg>
  )
}

export function svgDataUrl(element: ReactElement) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(renderToStaticMarkup(element))}`
}

export function layerDataUrl(layer: ArtLayer, density: number, roughness?: number) {
  return svgDataUrl(
    <InkSvg box={layer.box} density={density} roughness={roughness}>
      {layer.element}
    </InkSvg>,
  )
}
