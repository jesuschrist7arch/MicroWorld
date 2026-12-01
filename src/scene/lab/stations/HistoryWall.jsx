import { HISTORY, initials } from '../../../data/history.js'
import { labMaterials } from '../materials.js'
import { historyCardTexture, historyTitleTexture } from '../textures.js'
import StationLabel from './StationLabel.jsx'

// The Discovery Wall: ten timeline cards from 1665 to 1931, oldest top-left.
// Built facing +Z, then rotated onto the west wall.
const COLS = 5
const CARD_W = 0.82
const CARD_H = 0.56

export default function HistoryWall(props) {
  const m = labMaterials()
  return (
    <group {...props}>
      {/* Backing panel and title */}
      <mesh position={[0, 1.65, 0.01]}>
        <boxGeometry args={[4.7, 1.95, 0.03]} />
        <meshStandardMaterial color="#132126" roughness={0.8} />
      </mesh>
      <mesh position={[-0.35, 2.36, 0.03]}>
        <planeGeometry args={[3.6, 0.56]} />
        <meshBasicMaterial map={historyTitleTexture()} transparent toneMapped={false} />
      </mesh>
      {/* Timeline rule between the rows */}
      <mesh position={[0, 1.4, 0.03]} material={m.amberGlow}>
        <boxGeometry args={[4.5, 0.01, 0.004]} />
      </mesh>
      {HISTORY.map((entry, i) => {
        const col = i % COLS
        const row = Math.floor(i / COLS)
        return (
          <mesh key={entry.id} position={[(col - 2) * 0.9, row === 0 ? 1.74 : 1.06, 0.035]}>
            <planeGeometry args={[CARD_W, CARD_H]} />
            <meshBasicMaterial map={historyCardTexture(entry, initials(entry))} transparent toneMapped={false} />
          </mesh>
        )
      })}
      <StationLabel id="history" position={[0, 0.52, 0.05]} width={0.9} />
    </group>
  )
}
