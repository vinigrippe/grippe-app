import { fonts, palette } from '../config/theme'

interface SignHandProps {
  lines: string[]
  /** Draws a big cross above the text (close sign). */
  cross?: boolean
}

/**
 * A fist coming in from the right edge, holding up a hand-lettered sign.
 * `.sign-hand__body` can be mirrored in CSS to hold it from the left; the lettering stays readable.
 */
export function SignHand({ lines, cross = false }: SignHandProps) {
  const ink = palette.black
  const paper = palette.white
  const fontSize = lines.length > 1 || cross ? 40 : 48
  const textTop = cross ? 138 : 96 - (lines.length - 1) * 20

  return (
    <svg viewBox="0 0 260 300" className="sign-hand" aria-hidden="true" focusable="false">
      <g filter="url(#boil)" strokeLinecap="round" strokeLinejoin="round" stroke={ink} strokeWidth={9}>
        <g className="sign-hand__body">
          <rect x={110} y={150} width={22} height={140} rx={6} fill={paper} />
          <rect x={18} y={20} width={206} height={140} rx={24} fill={paper} />
          {cross && <path d="M96 36 L146 82 M146 34 L98 84" fill="none" strokeWidth={11} />}
          <path d="M150 212 C190 204 230 204 270 208 L270 262 C230 262 190 264 158 266" fill={paper} />
          <path
            d="M100 202 C100 188 112 182 125 184 L150 190 C162 194 166 210 161 222 L161 250 C161 266 149 274 133 272 L108 268 C94 266 90 252 96 240 Z"
            fill={paper}
          />
          <path
            d="M98 220 C108 216 118 216 128 220 M97 240 C108 236 118 236 130 240 M100 258 C110 254 120 254 130 257"
            fill="none"
            strokeWidth={7}
          />
          <path d="M110 198 C128 196 146 202 152 214" fill="none" strokeWidth={7} />
        </g>
        <text
          x={121}
          y={textTop}
          textAnchor="middle"
          fontFamily="var(--font-hand)"
          fontWeight={fonts.handWeight}
          fontSize={fontSize}
          fill={ink}
          stroke="none"
        >
          {lines.map((line, i) => (
            <tspan key={line} x={121} dy={i === 0 ? 0 : fontSize * 0.95}>
              {line}
            </tspan>
          ))}
        </text>
      </g>
    </svg>
  )
}
