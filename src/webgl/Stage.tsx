import './colorManagement'
import { Canvas } from '@react-three/fiber'
import { Suspense, type RefObject } from 'react'
import { Compositor } from './Compositor'
import { World } from './World'

export function Stage({ eventSource }: { eventSource: RefObject<HTMLElement | null> }) {
  return (
    <div className="stage" aria-hidden="true">
      <Canvas
        orthographic
        flat
        linear
        dpr={[1, 2]}
        camera={{ position: [0, 0, 100], zoom: 1, near: 0.1, far: 1000 }}
        gl={{ antialias: false, powerPreference: 'high-performance' }}
        eventSource={eventSource}
        eventPrefix="client"
      >
        <Compositor />
        <Suspense fallback={null}>
          <World />
        </Suspense>
      </Canvas>
    </div>
  )
}
