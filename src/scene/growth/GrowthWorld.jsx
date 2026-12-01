import { useLayoutEffect } from 'react'
import { useThree } from '@react-three/fiber'
import SpecimenLighting from '../specimen/SpecimenLighting.jsx'
import MicroEnvironment from '../specimen/MicroEnvironment.jsx'
import CameraRig from '../specimen/CameraRig.jsx'
import ScaleTracker from '../specimen/ScaleTracker.jsx'
import { OVERVIEW } from '../specimen/views.js'
import FissionCell from './FissionCell.jsx'

// The incubator's growth chamber: an E. coli cell dividing by binary fission.
// Same microscopic surroundings as the specimen view; 1 unit = 1 µm.
export default function GrowthWorld() {
  const get = useThree((s) => s.get)
  useLayoutEffect(() => {
    const { camera } = get()
    camera.fov = 40
    camera.near = 0.05
    camera.far = 120
    camera.position.set(...OVERVIEW.position)
    camera.lookAt(...OVERVIEW.target)
    camera.updateProjectionMatrix()
  }, [get])

  return (
    <>
      <fog attach="fog" args={['#07131a', 15, 44]} />
      <SpecimenLighting />
      <MicroEnvironment />
      <FissionCell />
      {/* Step back: the dividing cell and its daughters span about 6 µm. */}
      <CameraRig inspect fit={1.45} />
      <ScaleTracker scale={1} />
    </>
  )
}
