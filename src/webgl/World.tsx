import { use, useEffect } from 'react'
import { scribbles } from '../content/scene'
import { fontsReady } from '../lib/fonts'
import { useUi } from '../store/ui'
import { Figure } from './Figure'
import { Scribble } from './Scribble'
import { useLayout } from './useLayout'

export function World() {
  use(fontsReady)
  const layout = useLayout()
  const setReady = useUi((s) => s.setReady)

  useEffect(() => setReady(), [setReady])

  return (
    <>
      <Figure layout={layout} />
      {scribbles.map((scribble, index) => (
        <Scribble key={scribble.id} data={scribble} index={index} layout={layout} />
      ))}
    </>
  )
}
