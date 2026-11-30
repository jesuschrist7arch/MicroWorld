import { labMaterials } from '../materials.js'
import { incubatorDisplayTexture } from '../textures.js'
import { PetriStack } from '../props/Glassware.jsx'
import BlobShadow from '../props/BlobShadow.jsx'
import StationLabel from './StationLabel.jsx'

// A floor-standing incubator: an insulated cabinet held at a set temperature
// so microbes can grow. Glass inner door, cultures on the shelves. Front faces +Z.
export default function IncubatorStation(props) {
  const m = labMaterials()
  const w = 0.95
  const h = 1.75
  const d = 0.85
  return (
    <group {...props}>
      <mesh position-y={h / 2} material={m.whitePlastic}>
        <boxGeometry args={[w, h, d]} />
      </mesh>
      {/* Warm interior seen through the glass door */}
      <mesh position={[0, 0.95, d / 2 + 0.002]}>
        <planeGeometry args={[w - 0.16, 1.1]} />
        <meshStandardMaterial color="#3a2410" emissive="#f2a64a" emissiveIntensity={0.55} />
      </mesh>
      {[0.6, 0.95, 1.3].map((y) => (
        <group key={y}>
          <mesh position={[0, y, d / 2 + 0.01]} material={m.steel}>
            <boxGeometry args={[w - 0.18, 0.012, 0.02]} />
          </mesh>
          {[-0.22, 0, 0.22].map((x) => (
            <PetriStack key={x} position={[x, y + 0.008, d / 2 - 0.02]} count={2} agar="#e9c98d" scale={0.9} />
          ))}
        </group>
      ))}
      <mesh position={[0, 0.95, d / 2 + 0.03]} material={m.glass}>
        <boxGeometry args={[w - 0.12, 1.16, 0.015]} />
      </mesh>
      {/* Door frame, handle, display */}
      <mesh position={[w / 2 - 0.05, 0.95, d / 2 + 0.06]} material={m.steel}>
        <boxGeometry args={[0.025, 0.5, 0.03]} />
      </mesh>
      <mesh position={[0, 1.6, d / 2 + 0.004]}>
        <planeGeometry args={[0.3, 0.11]} />
        <meshBasicMaterial map={incubatorDisplayTexture()} toneMapped={false} />
      </mesh>
      <BlobShadow width={w + 0.4} depth={d + 0.4} />
      <StationLabel id="incubator" position={[0, 2.05, d / 2 - 0.1]} width={0.85} />
    </group>
  )
}
