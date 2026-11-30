import { useEffect, useRef } from 'react'
import { CameraControls } from '@react-three/drei'
import { useStore } from '../state/store.js'
import { SPECIMEN_VIEWS } from './views.js'

// Camera movement. CameraControls gives us:
//   one finger / left mouse drag  -> rotate
//   pinch / mouse wheel           -> zoom
//   two-finger drag / right drag  -> pan
// and smooth animated moves when we call setLookAt(..., true).
export default function CameraRig() {
  const controls = useRef()
  const selectedId = useStore((s) => s.selectedId)

  useEffect(() => {
    const view = (selectedId && SPECIMEN_VIEWS[selectedId]) || SPECIMEN_VIEWS.overview
    controls.current?.setLookAt(...view.position, ...view.target, true)
  }, [selectedId])

  return (
    <CameraControls
      ref={controls}
      makeDefault
      minDistance={1.6}
      maxDistance={22}
      smoothTime={0.45}
      draggingSmoothTime={0.12}
      maxPolarAngle={Math.PI * 0.8}
    />
  )
}
