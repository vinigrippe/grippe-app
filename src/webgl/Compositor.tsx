import { useFBO } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { Camera, Color, Mesh, PlaneGeometry, Scene, ShaderMaterial, Vector2 } from 'three'
import { effects } from '../config/effects'
import { palette } from '../config/theme'
import { crtFragment, fullscreenVertex } from './shaders'

// Module scope, so they are parsed before R3F turns colour management back on.
const SKY_TOP = new Color(palette.skyTop)
const SKY_BOTTOM = new Color(palette.skyBottom)

function createCrtPass() {
  const material = new ShaderMaterial({
    vertexShader: fullscreenVertex,
    fragmentShader: crtFragment,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uScene: { value: null },
      uResolution: { value: new Vector2(1, 1) },
      uDpr: { value: 1 },
      uTime: { value: 0 },
      uStep: { value: 0 },
      uSkyTop: { value: SKY_TOP },
      uSkyBottom: { value: SKY_BOTTOM },
      uDitherBlock: { value: effects.dither.blockPx },
      uDitherLevels: { value: effects.dither.levels },
      uScanline: { value: effects.crt.scanline },
      uScanlinePx: { value: effects.crt.scanlinePx },
      uVignette: { value: effects.crt.vignette },
      uAberration: { value: effects.crt.aberrationPx },
      uRoll: { value: effects.crt.roll },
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

/** Takes over R3F's render loop: draws the scene into a transparent target, then runs the CRT pass on it. */
export function Compositor() {
  const target = useFBO({ depthBuffer: false })
  const pass = useMemo(createCrtPass, [])

  useEffect(() => () => pass.dispose(), [pass])

  useFrame(({ gl, scene, camera, size, viewport, clock }) => {
    gl.setClearColor(0x000000, 0)
    gl.setRenderTarget(target)
    gl.render(scene, camera)

    const u = pass.material.uniforms
    const dpr = viewport.dpr
    u.uScene.value = target.texture
    u.uResolution.value.set(size.width * dpr, size.height * dpr)
    u.uDpr.value = dpr
    u.uTime.value = clock.elapsedTime
    u.uStep.value = effects.grainFps ? Math.floor(clock.elapsedTime * effects.grainFps) : 0
    u.uDitherBlock.value = effects.dither.blockPx * dpr
    u.uGrainBlock.value = effects.grain.blockPx * dpr

    gl.setRenderTarget(null)
    gl.render(pass.scene, pass.camera)
  }, 1)

  return null
}
