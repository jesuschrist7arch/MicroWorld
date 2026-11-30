import { CatmullRomCurve3, Vector3 } from 'three'

// Seeded random numbers: the same seed always gives the same sequence,
// so a "random" model looks identical every time the page loads.
export function createRng(seed = 1) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Pick a random point on the surface of a capsule (a cylinder with rounded ends)
 * lying along the Y axis. Returns the point and the outward surface direction.
 * Points are spread evenly by area, so the ends aren't over- or under-crowded.
 */
export function sampleCapsuleSurface(rng, radius, cylinderLength) {
  const half = cylinderLength / 2
  const sideArea = 2 * Math.PI * radius * cylinderLength
  const capsArea = 4 * Math.PI * radius * radius
  const theta = rng() * Math.PI * 2

  if (rng() < sideArea / (sideArea + capsArea)) {
    const normal = new Vector3(Math.cos(theta), 0, Math.sin(theta))
    const point = normal.clone().multiplyScalar(radius)
    point.y = (rng() * 2 - 1) * half
    return { point, normal }
  }

  // Uniform point on a hemisphere, then shift it to the top or bottom cap.
  const z = rng() // cos of angle from the pole
  const r = Math.sqrt(1 - z * z)
  const top = rng() < 0.5 ? 1 : -1
  const normal = new Vector3(r * Math.cos(theta), z * top, r * Math.sin(theta))
  const point = normal.clone().multiplyScalar(radius)
  point.y += half * top
  return { point, normal }
}

/** A random point inside a capsule (used to scatter ribosomes in the cytoplasm). */
export function sampleCapsuleVolume(rng, radius, cylinderLength) {
  const half = cylinderLength / 2
  for (;;) {
    const p = new Vector3((rng() * 2 - 1) * radius, (rng() * 2 - 1) * (half + radius), (rng() * 2 - 1) * radius)
    const dy = Math.max(Math.abs(p.y) - half, 0)
    if (p.x * p.x + p.z * p.z + dy * dy <= radius * radius) return p
  }
}

/**
 * A helix along +Y starting at the origin: the shape of a bacterial flagellum.
 * The radius ramps up from zero near the base, standing in for the hook
 * that joins the filament to the cell.
 */
export function helixCurve({ length, amplitude, pitch, phase = 0, points = 90 }) {
  const pts = []
  for (let i = 0; i <= points; i++) {
    const t = i / points
    const y = t * length
    const ramp = Math.min(t / 0.12, 1)
    const angle = (2 * Math.PI * y) / pitch + phase
    pts.push(new Vector3(ramp * amplitude * Math.cos(angle), y, ramp * amplitude * Math.sin(angle)))
  }
  return new CatmullRomCurve3(pts)
}

/**
 * A smooth, tangled path confined to an ellipsoid: the coiled chromosome
 * that forms the nucleoid.
 */
export function tangledCurve(rng, { radius, halfLength, points = 60 }) {
  const pts = []
  const p = new Vector3()
  const step = radius * 0.55
  for (let i = 0; i < points; i++) {
    const next = p.clone().add(new Vector3(rng() - 0.5, (rng() - 0.5) * 2.2, rng() - 0.5).multiplyScalar(step * 2))
    // Pull the point back inside the ellipsoid if it wandered out.
    const e = Math.hypot(next.x / radius, next.y / halfLength, next.z / radius)
    if (e > 1) next.divideScalar(e * 1.05)
    pts.push(next)
    p.copy(next)
  }
  return new CatmullRomCurve3(pts, false, 'catmullrom', 0.5)
}
