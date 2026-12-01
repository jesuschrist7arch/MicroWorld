import { FISSION_SECONDS } from '../../data/fission.js'

// Animation timeline position (0–1). Changes every frame, so it lives outside React.
export const fission = { t: 0 }

/** Moves the timeline forward. Returns true when it reaches the end. */
export function advanceFission(dt, speed) {
  fission.t = Math.min(1, fission.t + (dt * speed) / FISSION_SECONDS)
  return fission.t >= 1
}

export function seekFission(t) {
  fission.t = Math.min(1, Math.max(0, t))
}
