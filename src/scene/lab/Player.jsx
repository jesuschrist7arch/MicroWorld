import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Vector3 } from 'three'
import { useStore } from '../../state/store.js'
import { readMove } from '../../input/controls.js'
import { footstep } from '../../audio/sound.js'
import { COLLIDERS, STATION_LAYOUT } from './layout.js'
import { dampAngle, resolveCircle } from './collision.js'
import { placePlayer, player } from './playerState.js'
import Scientist from './Scientist.jsx'
import BlobShadow from './props/BlobShadow.jsx'

const WALK_SPEED = 2.4 // m/s at full joystick
const RUN_SPEED = 4.0 // m/s holding Shift
const RADIUS = 0.3 // footprint for collisions
const STATIONS = Object.entries(STATION_LAYOUT)

const target = new Vector3()

// Moves the scientist from joystick/keyboard input, relative to where the
// camera is looking, and animates the walk. Also works out which station
// the player is close enough to use.
export default function Player() {
  const root = useRef()
  const rig = useRef({})
  const phase = useRef(0)
  const nearRef = useRef(null)
  const walked = useRef(0)

  // Quick-travel: jump to the requested station's approach point.
  const spawnRequest = useStore((s) => s.spawnRequest)
  useEffect(() => {
    if (spawnRequest) placePlayer(STATION_LAYOUT[spawnRequest.stationId].approach)
  }, [spawnRequest])

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20) // avoid big jumps after a stutter
    // No walking while a full-screen panel (e.g. the library) is open.
    const { x, y, run } = useStore.getState().panel ? { x: 0, y: 0, run: false } : readMove()
    const amount = Math.min(1, Math.hypot(x, y))

    // Camera-relative directions: "forward" is into the screen.
    const yaw = player.cameraYaw
    const fx = -Math.sin(yaw)
    const fz = -Math.cos(yaw)
    const rx = Math.cos(yaw)
    const rz = -Math.sin(yaw)
    const speed = amount * (run ? RUN_SPEED : WALK_SPEED)
    target.set(rx * x + fx * y, 0, rz * x + fz * y)
    if (target.lengthSq() > 0) target.normalize().multiplyScalar(speed)

    // Ease velocity towards the target: quick to start, slightly quicker to stop.
    const response = 1 - Math.exp(-dt * (amount > 0 ? 10 : 14))
    player.velocity.lerp(target, response)

    const before = player.position.clone()
    player.position.addScaledVector(player.velocity, dt)
    resolveCircle(player.position, RADIUS, COLLIDERS)
    const moved = player.position.distanceTo(before)

    // If a wall stopped us, drop the blocked part of the velocity so we slide along it.
    if (dt > 0) player.velocity.copy(player.position).sub(before).divideScalar(dt).setY(0)

    // Face the direction of travel.
    const groundSpeed = Math.hypot(player.velocity.x, player.velocity.z)
    if (groundSpeed > 0.15) {
      player.facing = dampAngle(player.facing, Math.atan2(player.velocity.x, player.velocity.z), 1 - Math.exp(-dt * 12))
    }

    // Walk cycle: legs and arms swing in opposite pairs; the body bobs twice per cycle.
    const stepBefore = Math.floor(phase.current / Math.PI)
    phase.current += groundSpeed * dt * 5.2
    // One footstep sound each time a foot comes down (twice per walk cycle).
    if (groundSpeed > 0.4 && Math.floor(phase.current / Math.PI) !== stepBefore) footstep()
    const stride = Math.min(groundSpeed / WALK_SPEED, 1.3)
    const swing = Math.sin(phase.current) * 0.6 * stride
    const r = rig.current
    if (r.legL) {
      r.legL.rotation.x = swing
      r.legR.rotation.x = -swing
      r.armL.rotation.x = -swing * 0.8
      r.armR.rotation.x = swing * 0.8
      const breathe = Math.sin(clock.elapsedTime * 2.2) * 0.006
      r.torso.position.y = Math.abs(Math.sin(phase.current)) * 0.035 * stride + breathe
      r.head.rotation.x = 0.04 * stride
    }

    root.current.position.copy(player.position)
    root.current.rotation.y = player.facing

    // Which station (if any) is in range? Pick the nearest.
    let nearest = null
    let best = Infinity
    for (const [id, layout] of STATIONS) {
      const [px, pz] = layout.interact.point
      const d = Math.hypot(player.position.x - px, player.position.z - pz)
      if (d < layout.interact.radius && d < best) {
        best = d
        nearest = id
      }
    }
    if (nearest !== nearRef.current) {
      nearRef.current = nearest
      useStore.getState().setNearStation(nearest)
    }

    // Hide the first-visit hint once the player has walked a couple of metres.
    if (!useStore.getState().hasWalked) {
      walked.current += moved
      if (walked.current > 2) useStore.setState({ hasWalked: true })
    }
  })

  return (
    <group ref={root}>
      <Scientist rig={rig} />
      <BlobShadow width={0.8} depth={0.8} />
    </group>
  )
}
