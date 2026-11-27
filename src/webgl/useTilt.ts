import { useEffect, useRef } from 'react'
import { MathUtils, Vector2 } from 'three'

/** Degrees of tilt for the full parallax swing. */
const RANGE = 20
/** How fast the resting angle follows the phone, so the scene recentres once it is held still. */
const SETTLE = 0.02

type OrientationEvent = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<PermissionState>
}

/** Phone tilt as a -1 to 1 pointer, for parallax on touch screens; null until the device reports any. */
export function useTilt() {
  const tilt = useRef<Vector2 | null>(null)

  useEffect(() => {
    if (!('DeviceOrientationEvent' in window)) return
    let rest: { beta: number; gamma: number } | null = null

    const onOrientation = ({ beta, gamma }: DeviceOrientationEvent) => {
      if (beta === null || gamma === null) return
      rest ??= { beta, gamma }
      rest.beta += (beta - rest.beta) * SETTLE
      rest.gamma += (gamma - rest.gamma) * SETTLE
      tilt.current ??= new Vector2()
      tilt.current.set(
        MathUtils.clamp((gamma - rest.gamma) / RANGE, -1, 1),
        MathUtils.clamp((rest.beta - beta) / RANGE, -1, 1),
      )
    }

    // iOS only reports orientation once the visitor allows it, which has to be asked from a tap.
    const orientation = DeviceOrientationEvent as OrientationEvent
    const ask = () => void orientation.requestPermission?.().catch(() => undefined)

    window.addEventListener('deviceorientation', onOrientation)
    if (orientation.requestPermission) window.addEventListener('pointerup', ask, { once: true })
    return () => {
      window.removeEventListener('deviceorientation', onOrientation)
      window.removeEventListener('pointerup', ask)
    }
  }, [])

  return tilt
}
