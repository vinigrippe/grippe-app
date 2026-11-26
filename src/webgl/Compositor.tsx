import { useFBO } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { Camera, Color, Mesh, PlaneGeometry, Scene, ShaderMaterial, Vector2 } from 'three'
import { effects } from '../config/effects'
import { palette } from '../config/theme'
import { fullscreenVertex, inkFragment } from './shaders'

function createInkPass() {
  const material = new ShaderMaterial({
    vertexShader: fullscreenVertex,
    fragmentShader: inkFragment,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uScene: { value: null },
      uResolution: { value: new Vector2(1, 1) },
      uStep: { value: 0 },
      uJitterAmplitude: { value: effects.jitter.amplitude },
      uJitterFrequency: { value: effects.jitter.frequency },
      uGrainBlock: { value: effects.grain.blockPx },
      uGrainAmount: { value: effects.grain.amount },
    },
  })
  const quad = new Mesh(new PlaneGeometry(2, 2), material)
  quad.frustumCulled = false
  return {
    material,
    scene: new Scene().add(quad),
    camera: new Camera(),
    dispose: () => {
      material.dispose()
      quad.geometry.dispose()
    },
  }
}

const BACKGROUND = new Color(palette.green)

/** Takes over R3F's render loop: draws the scene into a target, then runs the ink pass on it. */
export function Compositor() {
  const target = useFBO({ depthBuffer: false })
  const pass = useMemo(createInkPass, [])

  useEffect(() => () => pass.dispose(), [pass])

  useFrame(({ gl, scene, camera, size, viewport, clock }) => {
    gl.setClearColor(BACKGROUND, 1)
    gl.setRenderTarget(target)
    gl.render(scene, camera)

    const u = pass.material.uniforms
    u.uScene.value = target.texture
    u.uResolution.value.set(size.width * viewport.dpr, size.height * viewport.dpr)
    u.uStep.value = effects.boilFps ? Math.floor(clock.elapsedTime * effects.boilFps) : 0
    u.uGrainBlock.value = effects.grain.blockPx * viewport.dpr

    gl.setRenderTarget(null)
    gl.render(pass.scene, pass.camera)
  }, 1)

  return null
}
