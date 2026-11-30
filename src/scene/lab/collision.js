// Simple collision maths. No physics engine: the character is a circle on the
// floor, and furniture is a set of axis-aligned boxes. Cheap enough for any phone.

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v)

/** Pushes a circle (the character's footprint) out of any boxes it overlaps. Mutates `pos`. */
export function resolveCircle(pos, radius, boxes) {
  for (let pass = 0; pass < 2; pass++) {
    for (const b of boxes) {
      if (b.min[1] > 1) continue // overhead (e.g. the ceiling): can't walk into it
      const cx = clamp(pos.x, b.min[0], b.max[0])
      const cz = clamp(pos.z, b.min[2], b.max[2])
      const dx = pos.x - cx
      const dz = pos.z - cz
      const d2 = dx * dx + dz * dz
      if (d2 >= radius * radius) continue
      if (d2 > 1e-10) {
        const d = Math.sqrt(d2)
        pos.x += (dx / d) * (radius - d)
        pos.z += (dz / d) * (radius - d)
      } else {
        // Centre is inside the box: push out through the nearest side.
        const pushes = [
          [b.min[0] - radius - pos.x, 0],
          [b.max[0] + radius - pos.x, 0],
          [0, b.min[2] - radius - pos.z],
          [0, b.max[2] + radius - pos.z],
        ]
        pushes.sort((a, c) => Math.abs(a[0] + a[1]) - Math.abs(c[0] + c[1]))
        pos.x += pushes[0][0]
        pos.z += pushes[0][1]
      }
    }
  }
}

/**
 * Distance along a ray to the first box it hits, or `maxDist` if none.
 * Used to pull the camera in front of walls. (The "slab" method.)
 */
export function rayDistance(origin, dir, maxDist, boxes) {
  let best = maxDist
  for (const b of boxes) {
    let tNear = 0
    let tFar = best
    let hit = true
    for (let i = 0; i < 3; i++) {
      const o = i === 0 ? origin.x : i === 1 ? origin.y : origin.z
      const d = i === 0 ? dir.x : i === 1 ? dir.y : dir.z
      if (Math.abs(d) < 1e-8) {
        if (o < b.min[i] || o > b.max[i]) {
          hit = false
          break
        }
        continue
      }
      let t0 = (b.min[i] - o) / d
      let t1 = (b.max[i] - o) / d
      if (t0 > t1) [t0, t1] = [t1, t0]
      tNear = Math.max(tNear, t0)
      tFar = Math.min(tFar, t1)
      if (tNear > tFar) {
        hit = false
        break
      }
    }
    if (hit && tNear < best) best = tNear
  }
  return best
}

/** Smoothly turn angle `a` towards `b` by fraction `t`, taking the short way round. */
export function dampAngle(a, b, t) {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI
  if (diff < -Math.PI) diff += Math.PI * 2
  return a + diff * t
}
