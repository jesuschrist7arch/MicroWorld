import Bench from '../props/Bench.jsx'
import Microscope from '../props/Microscope.jsx'
import { PetriStack, TubeRack } from '../props/Glassware.jsx'
import StationLabel from './StationLabel.jsx'

// Microscope bench against the east wall. Becomes usable in Stage 4.
// Local +Z faces into the room.
export default function MicroscopeStation(props) {
  return (
    <group {...props}>
      <Bench length={4} depth={0.85}>
        <Microscope position={[0, 0, 0.05]} scale={1.15} />
        <PetriStack position={[-0.45, 0, 0.1]} count={4} />
        <PetriStack position={[-0.6, 0, -0.05]} count={2} agar="#d9c27f" />
        <TubeRack position={[0.55, 0, -0.1]} />
        {/* Box of microscope slides */}
        <mesh position={[0.4, 0.02, 0.15]}>
          <boxGeometry args={[0.1, 0.04, 0.08]} />
          <meshStandardMaterial color="#2f6fd1" roughness={0.6} />
        </mesh>
      </Bench>
      <StationLabel id="microscope" position={[0, 1.45, -0.4]} width={0.9} />
    </group>
  )
}
