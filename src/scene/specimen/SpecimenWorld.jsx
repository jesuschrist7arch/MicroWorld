import { useLayoutEffect } from 'react'
import { useThree } from '@react-three/fiber'
import SpecimenLighting from './SpecimenLighting.jsx'
import MicroEnvironment from './MicroEnvironment.jsx'
import Specimens from './Specimens.jsx'
import CameraRig from './CameraRig.jsx'
import ScaleTracker from './ScaleTracker.jsx'
import { SPECIMEN_VIEWS } from './views.js'

// The microscopic view from Stages 1–2, unchanged apart from living in its own
// world now. 1 unit = 1 micrometre.
export default function SpecimenWorld() {
  const get = useThree((s) => s.get)

  // Set the camera up for this world before the first frame draws.
  useLayoutEffect(() => {
    const { camera } = get()
    const { position, target } = SPECIMEN_VIEWS.overview
    camera.fov = 40
    camera.near = 0.05
    camera.far = 120
    camera.position.set(...position)
    camera.lookAt(...target)
    camera.updateProjectionMatrix()
  }, [get])

  return (
    <>
      <fog attach="fog" args={['#07131a', 15, 44]} />
      <SpecimenLighting />
      <MicroEnvironment />
      <Specimens />
      <CameraRig />
      <ScaleTracker />
    </>
  )
}
