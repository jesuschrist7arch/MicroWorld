import { useEffect, useLayoutEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Vector3 } from 'three'
import { input } from '../../input/controls.js'
import { COLLIDERS } from './layout.js'
import { rayDistance } from './collision.js'
import { player } from './playerState.js'

const PIVOT_HEIGHT = 1.45 // the camera orbits a point at shoulder height
const AIM_ABOVE = 0.3 // and looks slightly above it, so the character sits low in the frame
const MIN_PITCH = 0.05
const MAX_PITCH = 1.05
const MIN_DIST = 1.8
const MAX_DIST = 5.5
const CAMERA_BOXES = COLLIDERS.filter((b) => b.camera)

const pivot = new Vector3()
const dir = new Vector3()
const desired = new Vector3()

// Third-person camera. It sits behind and above the scientist, orbits when you
// drag (one finger or mouse), zooms with pinch or the mouse wheel, eases after
// the character, and slides in front of walls instead of passing through them.
export default function FollowCamera() {
  const get = useThree((s) => s.get)
  const gl = useThree((s) => s.gl)
  const smoothedPivot = useRef(new Vector3())
  const distance = useRef(player.cameraDistance)

  useLayoutEffect(() => {
    const { camera } = get()
    camera.near = 0.05
    camera.far = 60
    camera.updateProjectionMatrix()
    player.snapCamera = true
  }, [get])

  // Drag to look and pinch to zoom on the 3D view. The joystick is a separate
  // HTML element, so its touches never reach here.
  useEffect(() => {
    const el = gl.domElement
    const pointers = new Map()
    let pinch = 0

    const down = (e) => {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      el.setPointerCapture?.(e.pointerId)
      if (pointers.size === 2) pinch = spread()
    }
    const move = (e) => {
      const p = pointers.get(e.pointerId)
      if (!p) return
      if (pointers.size === 1) {
        input.lookDX += e.clientX - p.x
        input.lookDY += e.clientY - p.y
      }
      p.x = e.clientX
      p.y = e.clientY
      if (pointers.size === 2) {
        const s = spread()
        input.zoom += (pinch - s) * 0.008
        pinch = s
      }
    }
    const up = (e) => pointers.delete(e.pointerId)
    const wheel = (e) => {
      e.preventDefault()
      input.zoom += e.deltaY * 0.0025
    }
    const spread = () => {
      const [a, b] = [...pointers.values()]
      return Math.hypot(a.x - b.x, a.y - b.y)
    }

    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    el.addEventListener('wheel', wheel, { passive: false })
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      el.removeEventListener('wheel', wheel)
    }
  }, [gl])

  useFrame(({ camera, size }, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20)

    // Apply look input gathered since the last frame.
    player.cameraYaw -= input.lookDX * 0.0055
    player.cameraPitch = Math.min(MAX_PITCH, Math.max(MIN_PITCH, player.cameraPitch + input.lookDY * 0.0045))
    player.cameraDistance = Math.min(MAX_DIST, Math.max(MIN_DIST, player.cameraDistance + input.zoom))
    input.lookDX = input.lookDY = input.zoom = 0

    // The point the camera orbits, eased so small bumps don't shake the view.
    pivot.copy(player.position).setY(PIVOT_HEIGHT)
    if (player.snapCamera) smoothedPivot.current.copy(pivot)
    else smoothedPivot.current.lerp(pivot, 1 - Math.exp(-dt * 14))

    // Portrait phones see little sideways, so widen the view and step back a bit.
    const portrait = size.width < size.height
    const fov = portrait ? 68 : 55
    if (camera.fov !== fov) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
    const armLength = player.cameraDistance * (portrait ? 1.15 : 1)

    const yaw = player.cameraYaw
    const pitch = player.cameraPitch
    dir.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch))

    // Shorten the camera arm if a wall or tall furniture is in the way.
    const blocked = rayDistance(smoothedPivot.current, dir, armLength, CAMERA_BOXES)
    const want = Math.max(0.5, blocked - 0.25)
    if (player.snapCamera) distance.current = want
    else {
      // Pull in fast (so we never see through a wall), ease back out slowly.
      const rate = want < distance.current ? 20 : 4
      distance.current += (want - distance.current) * (1 - Math.exp(-dt * rate))
    }

    desired.copy(smoothedPivot.current).addScaledVector(dir, distance.current)
    camera.position.copy(desired)
    camera.lookAt(smoothedPivot.current.x, smoothedPivot.current.y + AIM_ABOVE, smoothedPivot.current.z)
    player.snapCamera = false
  })

  return null
}
