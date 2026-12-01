import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CatmullRomCurve3, MeshPhysicalMaterial, MeshStandardMaterial, Quaternion, SphereGeometry, TubeGeometry, Vector3 } from 'three'
import { createRimGlowMaterial } from '../scene/materials/rimGlow.js'
import { createRng } from './geometry.js'
import { disposeAll, pulseParts } from './parts.js'

// Saccharomyces cerevisiae (baker's yeast): an oval mother cell about 5 × 6 µm
// with a bud growing from the top. Sizes in µm; built along Y.
const MOTHER = [2.5, 3.0, 2.5] // radii
const BUD_R = 1.35
const BUD_Y = 3.55

export default function Yeast({ detail = 'high', seed = 9, highlight = 0, glow = 1, focus = null, ...props }) {
  const high = detail === 'high'
  const parts = useMemo(() => {
    const rng = createRng(seed)
    const mitochondria = []
    if (high) {
      for (let i = 0; i < 6; i++) {
        // The first one sits where its label points.
        const c = i === 0 ? new Vector3(1.3, -0.4, 1.2) : new Vector3((rng() - 0.5) * 2.6, (rng() - 0.5) * 3.2, (rng() - 0.5) * 2.6)
        const d = new Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).normalize()
        const n = new Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).normalize().multiplyScalar(0.25)
        const curve = new CatmullRomCurve3([c.clone().addScaledVector(d, -0.55), c.clone().add(n), c.clone().addScaledVector(d, 0.55)])
        mitochondria.push(new TubeGeometry(curve, 16, 0.13, 8, false))
      }
    }
    // Bud scars: rings left on the mother cell by earlier buds.
    const scars = [
      [0.9, -0.25, 0.4],
      [-0.7, 0.35, 0.65],
      [0.2, -0.85, -0.5],
    ].map(([x, y, z]) => {
      const dir = new Vector3(x, y, z).normalize()
      const pos = new Vector3(dir.x * MOTHER[0], dir.y * MOTHER[1], dir.z * MOTHER[2])
      // Turn the ring (a torus facing +Z) to lie flat on the cell surface.
      const quaternion = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), dir)
      return { pos, quaternion }
    })
    return { sphere: new SphereGeometry(1, high ? 48 : 20, high ? 32 : 14), mitochondria, scars }
  }, [seed, high])

  const mats = useMemo(
    () => ({
      wall: new MeshPhysicalMaterial({ color: '#f2d9a0', roughness: 0.35, clearcoat: 0.8, transparent: true, opacity: high ? 0.25 : 0.4, depthWrite: false, emissive: '#f2c37a', emissiveIntensity: 0.05 }),
      membrane: new MeshStandardMaterial({ color: '#8a6a2c', transparent: true, opacity: 0.25, depthWrite: false, emissive: '#3a2a08', emissiveIntensity: 0.3 }),
      nucleus: new MeshStandardMaterial({ color: '#7a8de8', roughness: 0.4, transparent: true, opacity: 0.85, emissive: '#2a3a8a', emissiveIntensity: 0.5 }),
      nucleolus: new MeshStandardMaterial({ color: '#3a3f9a', emissive: '#1a1f5a', emissiveIntensity: 0.4 }),
      vacuole: new MeshPhysicalMaterial({ color: '#9fd8ff', roughness: 0.1, transparent: true, opacity: 0.45, depthWrite: false, emissive: '#3a7aa8', emissiveIntensity: 0.3 }),
      mitochondria: new MeshStandardMaterial({ color: '#ea7f8f', roughness: 0.5, emissive: '#6a1f2a', emissiveIntensity: 0.5 }),
      scars: new MeshStandardMaterial({ color: '#b07a3a', roughness: 0.6, emissive: '#5a3a10', emissiveIntensity: 0.3 }),
      lipid: new MeshStandardMaterial({ color: '#f6e27a', roughness: 0.3, emissive: '#7a6a10', emissiveIntensity: 0.3 }),
      rim: createRimGlowMaterial({ color: '#f2c37a', intensity: glow }),
    }),
    [high, glow],
  )
  const partMaterials = useMemo(
    () => ({
      wall: [mats.wall],
      membrane: [mats.membrane],
      nucleus: [mats.nucleus, mats.nucleolus],
      vacuole: [mats.vacuole],
      mitochondria: [mats.mitochondria],
      budScars: [mats.scars],
      bud: [],
    }),
    [mats],
  )
  useEffect(() => () => disposeAll(mats, [parts.sphere], parts.mitochondria), [mats, parts])

  const bud = useRef()
  const rimRef = useRef()
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    // The bud grows slowly, then the cycle repeats (in reality this takes over an hour).
    const g = 0.75 + 0.25 * (0.5 + 0.5 * Math.sin(t * 0.25))
    bud.current.scale.setScalar(g)
    bud.current.position.y = MOTHER[1] + (BUD_Y - MOTHER[1]) * g + 0.05
    const u = rimRef.current.material.uniforms.uIntensity
    u.value += (glow * (1 + highlight) - u.value) * 0.1
    pulseParts(partMaterials, focus, t)
  })

  const { sphere } = parts
  return (
    <group {...props}>
      {high && (
        <>
          {/* Nucleus near the bud neck, as it is before it divides into the bud */}
          <group position={[0.2, 1.4, 0.1]}>
            <mesh geometry={sphere} scale={0.85} material={mats.nucleus} />
            <mesh geometry={sphere} scale={[0.35, 0.25, 0.3]} position={[0.35, 0.3, 0.3]} material={mats.nucleolus} />
          </group>
          <mesh geometry={sphere} scale={1.35} position={[-0.25, -0.9, 0.15]} material={mats.vacuole} renderOrder={1} />
          {parts.mitochondria.map((g, i) => (
            <mesh key={i} geometry={g} material={mats.mitochondria} />
          ))}
          {[
            [1.1, -1.8, -0.6],
            [-1.3, 0.6, -0.9],
            [0.9, 0.2, 1.2],
          ].map((p, i) => (
            <mesh key={i} geometry={sphere} scale={0.22} position={p} material={mats.lipid} />
          ))}
          {parts.scars.map(({ pos, quaternion }, i) => (
            <mesh key={i} position={pos} quaternion={quaternion} material={mats.scars}>
              <torusGeometry args={[0.38, 0.07, 8, 24]} />
            </mesh>
          ))}
          <mesh geometry={sphere} scale={MOTHER.map((r) => r * 0.95)} material={mats.membrane} renderOrder={2} />
        </>
      )}
      {/* Mother cell wall */}
      <mesh geometry={sphere} scale={MOTHER} material={mats.wall} renderOrder={3} />
      <mesh ref={rimRef} geometry={sphere} scale={MOTHER.map((r) => r * 1.02)} material={mats.rim} renderOrder={5} />
      {/* Bud */}
      <group ref={bud} position-y={BUD_Y}>
        <mesh geometry={sphere} scale={BUD_R} material={mats.wall} renderOrder={3} />
        <mesh geometry={sphere} scale={BUD_R * 1.03} material={mats.rim} renderOrder={5} />
      </group>
    </group>
  )
}
