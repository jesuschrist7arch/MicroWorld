import { labMaterials } from '../materials.js'
import { cabinetTexture, tiled } from '../textures.js'
import BlobShadow from './BlobShadow.jsx'

// One cabinet-front material per bench length, shared and reused.
const fronts = new Map()
function frontMaterial(length) {
  if (!fronts.has(length)) {
    const mat = labMaterials().cabinet.clone()
    mat.map = tiled(cabinetTexture(), length / 1.2, 1)
    fronts.set(length, mat)
  }
  return fronts.get(length)
}

// A lab bench: black resin worktop on light base cabinets.
// Built along local X; the front faces +Z. `children` sit on the worktop.
export default function Bench({ length = 2.4, depth = 0.75, height = 0.9, children, ...props }) {
  const m = labMaterials()
  const front = frontMaterial(length)

  const top = 0.04
  const plinth = 0.1
  const body = height - top - plinth

  return (
    <group {...props}>
      {/* Worktop, overhanging the cabinets a little */}
      <mesh position={[0, height - top / 2, 0]} material={m.benchTop}>
        <boxGeometry args={[length, top, depth]} />
      </mesh>
      {/* Cabinets: textured front, plain sides */}
      <mesh position={[0, plinth + body / 2, -0.03]} material={[m.cabinetSide, m.cabinetSide, m.cabinetSide, m.cabinetSide, front, m.cabinetSide]}>
        <boxGeometry args={[length - 0.04, body, depth - 0.06]} />
      </mesh>
      {/* Recessed plinth */}
      <mesh position={[0, plinth / 2, -0.06]} material={m.blackPlastic}>
        <boxGeometry args={[length - 0.04, plinth, depth - 0.14]} />
      </mesh>
      <BlobShadow width={length + 0.5} depth={depth + 0.5} />
      <group position={[0, height, 0]}>{children}</group>
    </group>
  )
}
