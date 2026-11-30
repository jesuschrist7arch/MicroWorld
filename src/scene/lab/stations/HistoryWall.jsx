import { labMaterials } from '../materials.js'
import { historyTitleTexture } from '../textures.js'
import StationLabel from './StationLabel.jsx'

// A wall-mounted timeline. Portraits and discoveries arrive in Stage 8;
// for now the frames hang empty. Built facing +Z, rotated onto the west wall.
export default function HistoryWall(props) {
  const m = labMaterials()
  const frames = [-1.7, -0.85, 0, 0.85, 1.7]
  return (
    <group {...props}>
      {/* Backing panel */}
      <mesh position={[0, 1.65, 0.01]}>
        <boxGeometry args={[4.6, 1.9, 0.03]} />
        <meshStandardMaterial color="#132126" roughness={0.8} />
      </mesh>
      <mesh position={[-0.35, 2.36, 0.03]}>
        <planeGeometry args={[3.6, 0.56]} />
        <meshBasicMaterial map={historyTitleTexture()} transparent toneMapped={false} />
      </mesh>
      {/* Timeline line */}
      <mesh position={[0, 1.02, 0.03]} material={m.amberGlow}>
        <boxGeometry args={[4.1, 0.012, 0.005]} />
      </mesh>
      {frames.map((x) => (
        <group key={x} position={[x, 1.55, 0.03]}>
          <mesh material={m.steel}>
            <boxGeometry args={[0.58, 0.74, 0.03]} />
          </mesh>
          <mesh position-z={0.017}>
            <planeGeometry args={[0.5, 0.66]} />
            <meshStandardMaterial color="#0b1518" roughness={0.3} />
          </mesh>
          <mesh position={[0, -0.53, 0]} material={m.amberGlow}>
            <circleGeometry args={[0.025, 16]} />
          </mesh>
        </group>
      ))}
      <StationLabel id="history" position={[1.5, 0.75, 0.05]} width={0.9} />
    </group>
  )
}
