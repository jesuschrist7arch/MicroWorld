import { Vector3 } from 'three'
import { SPAWN } from './layout.js'

// Where the player is. Kept outside React so it survives switching to the
// specimen view and back, and so the camera and the character can share it
// every frame without re-rendering anything.
export const player = {
  position: new Vector3(SPAWN.position[0], 0, SPAWN.position[1]),
  velocity: new Vector3(),
  facing: SPAWN.facing,
  cameraYaw: SPAWN.cameraYaw,
  cameraPitch: 0.36,
  cameraDistance: 3.2,
  snapCamera: true, // jump the camera into place on the next frame instead of easing
}

export function placePlayer({ position, facing, cameraYaw }) {
  player.position.set(position[0], 0, position[1])
  player.velocity.set(0, 0, 0)
  player.facing = facing
  player.cameraYaw = cameraYaw
  player.cameraPitch = 0.36
  player.snapCamera = true
}
