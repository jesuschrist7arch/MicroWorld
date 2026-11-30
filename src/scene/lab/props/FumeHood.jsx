import { labMaterials } from '../materials.js'
import { Beaker, Bottle } from './Glassware.jsx'
import BlobShadow from './BlobShadow.jsx'

// A fume hood: an enclosed, ventilated workspace with a sliding glass sash.
// Front faces +Z.
export default function FumeHood(props) {
  const m = labMaterials()
  const w = 1.7
  const d = 0.9
  return (
    <group {...props}>
      {/* Base cabinet and worktop */}
      <mesh position={[0, 0.45, 0]} material={m.cabinetSide}>
        <boxGeometry args={[w, 0.9, d]} />
      </mesh>
      <mesh position={[0, 0.92, 0]} material={m.benchTop}>
        <boxGeometry args={[w, 0.04, d]} />
      </mesh>
      {/* Enclosure: back, sides, top */}
      <mesh position={[0, 1.6, -d / 2 + 0.03]} material={m.whitePlastic}>
        <boxGeometry args={[w, 1.32, 0.06]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (w / 2 - 0.04), 1.6, 0]} material={m.whitePlastic}>
          <boxGeometry args={[0.08, 1.32, d]} />
        </mesh>
      ))}
      <mesh position={[0, 2.3, 0]} material={m.whitePlastic}>
        <boxGeometry args={[w, 0.12, d]} />
      </mesh>
      {/* Interior light strip */}
      <mesh position={[0, 2.22, 0.1]} rotation-x={Math.PI / 2} material={m.tealGlow}>
        <planeGeometry args={[w - 0.3, 0.05]} />
      </mesh>
      {/* Glass sash, half open */}
      <mesh position={[0, 1.78, d / 2 - 0.02]} material={m.glass}>
        <boxGeometry args={[w - 0.16, 0.8, 0.012]} />
      </mesh>
      <mesh position={[0, 1.39, d / 2 - 0.02]} material={m.steel}>
        <boxGeometry args={[w - 0.16, 0.03, 0.03]} />
      </mesh>
      {/* Contents */}
      <Beaker position={[-0.35, 0.94, 0]} liquid="#8fdc7a" />
      <Bottle position={[0.1, 0.94, -0.1]} />
      <Bottle position={[0.22, 0.94, -0.05]} scale={0.8} />
      <BlobShadow width={w + 0.4} depth={d + 0.4} />
    </group>
  )
}
