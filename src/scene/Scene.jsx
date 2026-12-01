import { useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { useStore } from '../state/store.js'
import LabWorld from './lab/LabWorld.jsx'
import SpecimenWorld from './specimen/SpecimenWorld.jsx'
import MicroscopeWorld from './microscope/MicroscopeWorld.jsx'
import GrowthWorld from './growth/GrowthWorld.jsx'
import SharedEnvironment from './SharedEnvironment.jsx'
import { player } from './lab/playerState.js'
import { fission, seekFission } from './growth/fissionState.js'

// Lets automated tests read the app's state. Harmless for visitors.
window.__microworld = { store: useStore, player, fission, seekFission }

// One WebGL canvas for the whole app. It shows one world at a time:
// the walkable lab (metres) or the microscopic specimen view (micrometres).
// Swapping the contents, rather than the canvas, avoids re-creating the
// graphics context, which is slow and can fail on phones.
export default function Scene() {
  const world = useStore((s) => s.world)
  const setQuality = useStore((s) => s.setQuality)
  const setSceneFailed = useStore((s) => s.setSceneFailed)
  const select = useStore((s) => s.select)
  const quality = useStore((s) => s.quality)
  // Sharper on high-density screens, capped at 2×; 1× when quality is low.
  const dpr = quality === 'low' ? 1 : Math.min(window.devicePixelRatio || 1, 2)

  return (
    <Canvas
      dpr={dpr}
      camera={{ position: [0, 1.6, 7], fov: 55, near: 0.05, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        window.__microworld.gl = gl
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault()
          setSceneFailed()
        })
      }}
      // In the specimen view, a tap on empty space (not a drag) clears the selection.
      onPointerMissed={() => world === 'specimen' && select(null)}
    >
      {/* Watches the frame rate and lowers quality if the device struggles. */}
      <PerformanceMonitor
        onDecline={() => setQuality('low', { auto: true })}
      />
      <SharedEnvironment />
      {world === 'lab' && <LabWorld />}
      {world === 'specimen' && <SpecimenWorld />}
      {world === 'microscope' && <MicroscopeWorld />}
      {world === 'growth' && <GrowthWorld />}
      <ReadySignal />
    </Canvas>
  )
}

// Tells the interface the first frames have rendered so the loading screen can fade.
function ReadySignal() {
  const setSceneReady = useStore((s) => s.setSceneReady)
  useEffect(() => {
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(setSceneReady)
    })
    return () => cancelAnimationFrame(id)
  }, [setSceneReady])
  return null
}
