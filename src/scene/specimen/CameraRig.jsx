import { useEffect, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import { CameraControls } from '@react-three/drei'
import { Vector3 } from 'three'
import { useStore } from '../../state/store.js'
import { OVERVIEW, SELECTED_VIEW } from './views.js'

const CARD_SIDE_WIDTH = 384 // desktop side panel width + margin, in px (see .card in CSS)
const WIDE = 900 // px; matches the CSS breakpoint

// Camera movement. CameraControls gives us:
//   one finger / left mouse drag  -> rotate
//   pinch / mouse wheel           -> zoom
//   two-finger drag / right drag  -> pan
// and smooth animated moves when we call setLookAt(..., true).
export default function CameraRig({ inspect = false, fit = 1 }) {
  const controls = useRef()
  const firstMove = useRef(true)
  // Move in close when the profile card or the structure labels are open.
  const inspecting = useStore((s) => inspect || Boolean(s.selectedId) || s.structureMode)
  const size = useThree((s) => s.size)
  const camera = useThree((s) => s.camera)

  useEffect(() => {
    const c = controls.current
    if (!c) return
    const view = inspecting ? SELECTED_VIEW : OVERVIEW
    const target = new Vector3(...view.target)
    const offset = new Vector3(...view.position).sub(target)

    // Portrait screens see less sideways, so step back to keep the organism in frame.
    const aspect = size.width / size.height
    offset.multiplyScalar(fit * Math.max(1, (inspecting ? 1.1 : 0.75) / aspect))
    const position = target.clone().add(offset)
    // Jump straight into place when the view opens; glide for every move after that.
    const animate = !firstMove.current
    firstMove.current = false
    c.setLookAt(position.x, position.y, position.z, target.x, target.y, target.z, animate)

    // Slide the view so the selected organism sits in the space the info card leaves free:
    // to the left of the side panel on wide screens, above the bottom sheet on phones.
    let ox = 0
    let oy = 0
    if (inspecting) {
      const visibleHeight = 2 * offset.length() * Math.tan((camera.fov * Math.PI) / 360)
      const unitsPerPx = visibleHeight / size.height
      if (size.width >= WIDE) ox = (CARD_SIDE_WIDTH / 2) * unitsPerPx
      else oy = 0.2 * size.height * unitsPerPx // positive y raises the subject on screen
    }
    c.setFocalOffset(ox, oy, 0, animate)
  }, [inspecting, fit, size.width, size.height, camera])

  return (
    <CameraControls
      ref={controls}
      makeDefault
      minDistance={1.6}
      maxDistance={24}
      smoothTime={0.45}
      draggingSmoothTime={0.12}
      maxPolarAngle={Math.PI * 0.8}
    />
  )
}
