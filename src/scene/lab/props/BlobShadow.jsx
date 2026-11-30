import { labMaterials } from '../materials.js'

// A soft dark patch on the floor. Real-time shadows are expensive on phones,
// so furniture and the character "sit" on these instead.
export default function BlobShadow({ width = 1, depth = 1, position = [0, 0, 0] }) {
  return (
    <mesh position={[position[0], 0.004, position[2]]} rotation-x={-Math.PI / 2} material={labMaterials().blob} renderOrder={-1}>
      <planeGeometry args={[width, depth]} />
    </mesh>
  )
}
