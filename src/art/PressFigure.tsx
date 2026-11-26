import { fonts, palette } from '../config/theme'

/** Faint stick figure pointing at the sign, drawn in background-tinted ink. */
export function PressFigure({ label }: { label: string }) {
  const ink = palette.greenDark

  return (
    <svg viewBox="0 0 200 250" className="press-figure" aria-hidden="true" focusable="false">
      <g
        filter="url(#boil)"
        opacity={0.55}
        fill="none"
        stroke={ink}
        strokeWidth={7}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <g fill={ink} stroke="none" fontFamily="var(--font-hand)" fontWeight={fonts.handWeight}>
          <text x={34} y={50} fontSize={46} transform="rotate(-12 34 50)">
            ?
          </text>
          <text x={100} y={236} textAnchor="middle" fontSize={40}>
            {label}
          </text>
          <circle cx={80} cy={66} r={3.5} />
          <circle cx={101} cy={66} r={3.5} />
          <path d="M86 84 C90 80 98 80 100 86 C98 90 90 90 86 84 Z" />
        </g>
        <g className="press-figure__arm">
          <path d="M108 122 C128 118 148 112 170 104" />
          <path d="M164 98 L172 104 L163 110" strokeWidth={6} />
        </g>
        <path d="M72 124 C62 134 58 144 62 154" />
        <path d="M82 154 L78 186 L66 190 M100 154 L104 186 L116 190" />
        <ellipse cx={90} cy={128} rx={21} ry={25} />
        <circle cx={90} cy={70} r={31} />
      </g>
    </svg>
  )
}
