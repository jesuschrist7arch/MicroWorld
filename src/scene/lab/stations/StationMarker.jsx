import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useStore } from '../../../state/store.js'
import { STATIONS_BY_ID } from '../../../data/stations.js'
import { STATION_LAYOUT } from '../layout.js'

// A glowing ring on the floor showing where to stand to use a station.
// It brightens and pulses while the player is in range.
export default function StationMarker({ id }) {
  const near = useStore((s) => s.nearStationId === id)
  const { ready } = STATIONS_BY_ID[id]
  const { position, radius } = STATION_LAYOUT[id].marker
  const ring = useRef()

  useFrame(({ clock }) => {
    const m = ring.current.material
    const target = near ? 0.75 + Math.sin(clock.elapsedTime * 4) * 0.2 : 0.28
    m.opacity += (target - m.opacity) * 0.15
  })

  return (
    <mesh ref={ring} position={[position[0], 0.006, position[1]]} rotation-x={-Math.PI / 2}>
      <ringGeometry args={[radius - 0.035, radius, 64]} />
      <meshBasicMaterial color={ready ? '#5fe0cc' : '#f2c37a'} transparent opacity={0.28} depthWrite={false} toneMapped={false} />
    </mesh>
  )
}
