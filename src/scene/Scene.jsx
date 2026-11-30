import { useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { useStore } from '../state/store.js'
import Lighting from './Lighting.jsx'
import LabEnvironment from './LabEnvironment.jsx'
import CameraRig from './CameraRig.jsx'
import ScaleTracker from './ScaleTracker.jsx'
import Specimens from './Specimens.jsx'

// Scene units are micrometres (µm): 1 unit in 3D space = 1 µm.
// This keeps model sizes comparable and lets us draw a true scale bar.

export default function Scene() {
  const setQuality = useStore((s) => s.setQuality)
  const setSceneFailed = useStore((s) => s.setSceneFailed)
  const select = useStore((s) => s.select)
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio || 1, 2))

  return (
    <Canvas
      dpr={dpr}
      camera={{ position: [0, 1.2, 9], fov: 40, near: 0.05, far: 120 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault()
          setSceneFailed()
        })
      }}
      // A tap on empty space (not a drag) clears the selection.
      onPointerMissed={() => select(null)}
    >
      {/* Watches the frame rate and lowers quality if the device struggles. */}
      <PerformanceMonitor
        onDecline={() => {
          setDpr(1)
          setQuality('low')
        }}
      />
      <fog attach="fog" args={['#07131a', 15, 44]} />
      <Lighting />
      <LabEnvironment />
      <Specimens />
      <CameraRig />
      <ScaleTracker />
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
