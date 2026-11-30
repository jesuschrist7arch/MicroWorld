import { useEffect } from 'react'
import { attachKeyboard } from '../../input/controls.js'
import { ROOM, STATION_LAYOUT as L } from './layout.js'
import LabLighting from './LabLighting.jsx'
import Room from './Room.jsx'
import Player from './Player.jsx'
import FollowCamera from './FollowCamera.jsx'
import SpecimenStation from './stations/SpecimenStation.jsx'
import MicroscopeStation from './stations/MicroscopeStation.jsx'
import IncubatorStation from './stations/IncubatorStation.jsx'
import HistoryWall from './stations/HistoryWall.jsx'
import Terminal from './stations/Terminal.jsx'
import StationMarker from './stations/StationMarker.jsx'
import MergeStatic from './MergeStatic.jsx'

// The walkable MicroWorld laboratory. 1 unit = 1 metre.
export default function LabWorld() {
  useEffect(attachKeyboard, [])

  return (
    <>
      <color attach="background" args={['#0b1215']} />
      <LabLighting />
      {/* Everything that never moves is merged into a few meshes for speed. */}
      <MergeStatic>
        <Room />
        <MicroscopeStation position={[ROOM.halfX - 0.425, 0, L.microscope.position[2]]} rotation-y={-Math.PI / 2} />
        <IncubatorStation position={L.incubator.position} />
        <HistoryWall position={[-ROOM.halfX + 0.01, 0, L.history.position[2]]} rotation-y={Math.PI / 2} />
        <Terminal id="library" title="Microbe Library" line="Opens in Stage 5" position={L.library.position} />
        <Terminal id="quiz" title="Identify it!" line="Opens in Stage 9" position={L.quiz.position} rotation-y={-Math.PI / 2} />
      </MergeStatic>

      {/* The specimen station animates, so it stays separate. */}
      <SpecimenStation position={L.specimen.position} />

      {Object.keys(L).map((id) => (
        <StationMarker key={id} id={id} />
      ))}

      <Player />
      <FollowCamera />
    </>
  )
}
