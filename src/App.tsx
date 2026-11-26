import { useRef } from 'react'
import { profile } from './content/profile'
import { BoilFilters } from './ui/BoilFilters'
import { Controls } from './ui/Controls'
import { Panel } from './ui/Panel'
import { Stage } from './webgl/Stage'

export function App() {
  const root = useRef<HTMLDivElement>(null)

  return (
    <div ref={root} className="app">
      <BoilFilters />
      <h1 className="sr-only">
        {profile.name}, {profile.role} in {profile.location}
      </h1>
      <Stage eventSource={root} />
      <Panel />
      <Controls />
    </div>
  )
}
