import { palette } from '../config/theme'

/** Hand-lettered "PRESS?" over a classic arrow cursor that keeps tapping towards the button. */
export function PressHint({ label }: { label: string }) {
  return (
    <span className="press-hint">
      <span className="press-hint__label">{label}</span>
      <svg className="press-hint__cursor" viewBox="-1 -1 14 21" aria-hidden="true" focusable="false">
        <path
          d="M0 0 V16 L4 12.2 L6.6 18.4 L9.4 17.2 L6.9 11.2 H12 Z"
          fill={palette.white}
          stroke={palette.black}
          strokeWidth={1.2}
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}
