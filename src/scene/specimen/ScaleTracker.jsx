import { useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Vector3 } from 'three'
import { useStore } from '../../state/store.js'
import { MODELS } from '../../organisms/registry.js'

const target = new Vector3()

// Each frame, work out how many screen pixels 1 µm covers at the point the
// camera is looking at, and share it with the HTML scale bar.
export default function ScaleTracker({ scale }) {
  const controls = useThree((s) => s.controls)

  // Hide the scale bar when leaving the microscopic view.
  useEffect(() => () => useStore.setState({ pxPerMicron: 0 }), [])

  useFrame(({ camera, size }) => {
    if (!controls?.getTarget) return
    controls.getTarget(target)
    const distance = camera.position.distanceTo(target)
    const visibleHeight = 2 * distance * Math.tan((camera.fov * Math.PI) / 360)
    // Pixels per scene unit, times scene units per µm (each organism is magnified differently).
    const px = (size.height / visibleHeight) * (scale ?? MODELS[useStore.getState().specimenId].scale)

    // Only update when it changes noticeably, so the interface isn't re-rendered every frame.
    const prev = useStore.getState().pxPerMicron
    if (Math.abs(px - prev) / (prev || 1) > 0.01) useStore.setState({ pxPerMicron: px })
  })

  return null
}
