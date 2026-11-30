import { labMaterials } from '../materials.js'
import { Bottle, Flask } from './Glassware.jsx'
import BlobShadow from './BlobShadow.jsx'

// Open steel shelving with bottles, flasks and storage boxes. Front faces +Z.
export default function Shelves({ width = 3.8, ...props }) {
  const m = labMaterials()
  const levels = [0.12, 0.62, 1.12, 1.62, 2.04]
  const depth = 0.42

  return (
    <group {...props}>
      {[-1, 1].map((side) =>
        [-1, 1].map((fb) => (
          <mesh key={`${side}${fb}`} position={[side * (width / 2 - 0.02), 1.04, fb * (depth / 2 - 0.02)]} material={m.darkSteel}>
            <boxGeometry args={[0.03, 2.08, 0.03]} />
          </mesh>
        )),
      )}
      {levels.map((y) => (
        <mesh key={y} position-y={y} material={m.steel}>
          <boxGeometry args={[width, 0.025, depth]} />
        </mesh>
      ))}

      {/* Contents: a repeating but varied arrangement */}
      {levels.slice(0, 4).map((y, row) =>
        Array.from({ length: 7 }, (_, i) => {
          const x = -width / 2 + 0.3 + i * ((width - 0.6) / 6)
          const kind = (i + row * 2) % 4
          if (kind === 0) return <Bottle key={i} position={[x, y + 0.012, 0]} scale={1.1} />
          if (kind === 1) return <Flask key={i} position={[x, y + 0.012, 0.02]} scale={1.3} liquid={row % 2 ? '#ea9fc4' : '#5fe0cc'} />
          if (kind === 2)
            return (
              <mesh key={i} position={[x, y + 0.11, -0.02]} material={m.whitePlastic}>
                <boxGeometry args={[0.32, 0.2, 0.3]} />
              </mesh>
            )
          return (
            <group key={i} position={[x, y + 0.012, 0]}>
              <Bottle position={[-0.05, 0, 0]} scale={0.8} />
              <Bottle position={[0.05, 0, 0.03]} scale={0.8} />
            </group>
          )
        }),
      )}
      <BlobShadow width={width + 0.4} depth={depth + 0.5} />
    </group>
  )
}
