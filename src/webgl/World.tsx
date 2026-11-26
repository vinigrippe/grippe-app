import { useThree } from '@react-three/fiber'
import { use, useEffect, useState } from 'react'
import { MathUtils } from 'three'
import { HEAD_UNITS } from '../art/head'
import { scribbles } from '../content/scene'
import { fontsReady } from '../lib/fonts'
import { useUi } from '../store/ui'
import { Head } from './Head'
import { Scribble } from './Scribble'
import { useLayout } from './useLayout'

export function World() {
  use(fontsReady)
  const layout = useLayout()
  const dpr = useThree((s) => s.viewport.dpr)
  // Rasterise drawings once, sharp enough for the head's on-screen size.
  const [density] = useState(() => MathUtils.clamp((layout.headSize * dpr) / HEAD_UNITS, 0.8, 2))
  const setReady = useUi((s) => s.setReady)

  useEffect(() => setReady(), [setReady])

  return (
    <>
      <Head layout={layout} density={density} />
      {scribbles.map((scribble, index) => (
        <Scribble key={scribble.id} data={scribble} index={index} layout={layout} />
      ))}
    </>
  )
}
