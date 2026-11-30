import { STATIONS_BY_ID } from '../../../data/stations.js'
import { labelTexture } from '../textures.js'

// A name plate for a station, e.g. "MICROSCOPE — Stage 4".
export default function StationLabel({ id, width = 0.9, ...props }) {
  const station = STATIONS_BY_ID[id]
  const subtitle = station.ready ? station.detail : `Opens in Stage ${station.stage}`
  return (
    <mesh {...props}>
      <planeGeometry args={[width, width / 4]} />
      <meshBasicMaterial map={labelTexture(station.name, subtitle, station.ready)} transparent toneMapped={false} />
    </mesh>
  )
}
