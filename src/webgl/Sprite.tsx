import type { ThreeElements } from '@react-three/fiber'
import type { Texture } from 'three'

type SpriteProps = ThreeElements['mesh'] & { texture: Texture }

/** Unit plane showing a transparent texture; size it with `scale`. */
export function Sprite({ texture, ...props }: SpriteProps) {
  return (
    <mesh {...props}>
      <planeGeometry />
      <meshBasicMaterial map={texture} transparent depthTest={false} depthWrite={false} toneMapped={false} />
    </mesh>
  )
}
