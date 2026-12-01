import { Vector3 } from 'three'
import { createRng } from './geometry.js'

// Positions that both a model and its structure labels need to agree on.

export const SAUREUS_R = 0.5 // coccus radius, µm

/** S. aureus: grow a grape-like cluster where each coccus touches one already placed. */
export function saureusCluster(seed, count) {
  const rng = createRng(seed)
  const centres = [new Vector3()]
  let guard = 0
  while (centres.length < count && guard++ < 500) {
    const from = centres[Math.floor(rng() * centres.length)]
    const dir = new Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).normalize()
    const c = from.clone().addScaledVector(dir, SAUREUS_R * 1.9)
    if (centres.every((o) => o.distanceTo(c) > SAUREUS_R * 1.8)) centres.push(c)
  }
  const middle = centres.reduce((a, c) => a.add(c), new Vector3()).divideScalar(centres.length)
  return { centres: centres.map((c) => c.sub(middle)), rng }
}
