import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MeshPhysicalMaterial, MeshStandardMaterial, Object3D, SphereGeometry, TubeGeometry, Vector3 } from 'three'
import { createRimGlowMaterial } from '../scene/materials/rimGlow.js'
import { createRng, tangledCurve } from './geometry.js'
import { disposeAll, pulseParts } from './parts.js'

// Staphylococcus aureus: a grape-like cluster of spherical cells (cocci),
// each about 1 µm across. Sizes in µm.
const R = 0.5

function buildCluster(rng, count) {
  // Grow a cluster: each new coccus touches one already placed, in a random direction.
  const centres = [new Vector3()]
  let guard = 0
  while (centres.length < count && guard++ < 500) {
    const from = centres[Math.floor(rng() * centres.length)]
    const dir = new Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).normalize()
    const c = from.clone().addScaledVector(dir, R * 1.9)
    if (centres.every((o) => o.distanceTo(c) > R * 1.8)) centres.push(c)
  }
  const middle = centres.reduce((a, c) => a.add(c), new Vector3()).divideScalar(centres.length)
  return centres.map((c) => c.sub(middle))
}

export default function SAureus({ detail = 'high', seed = 3, highlight = 0, glow = 1, focus = null, ...props }) {
  const high = detail === 'high'
  const parts = useMemo(() => {
    const rng = createRng(seed)
    const centres = buildCluster(rng, high ? 9 : 5)
    const ribosomes = []
    if (high) {
      for (const c of centres)
        for (let i = 0; i < 45; i++) {
          const p = new Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).normalize().multiplyScalar(Math.cbrt(rng()) * R * 0.75)
          ribosomes.push(p.add(c))
        }
    }
    const nucleoids = high ? centres.map((c) => ({ c, geo: new TubeGeometry(tangledCurve(rng, { radius: R * 0.3, halfLength: R * 0.3, points: 30 }), 160, 0.012, 4, false) })) : []
    return {
      centres,
      ribosomes,
      nucleoids,
      // The last cell is mid-division: a septum is forming across it.
      dividing: centres.length - 1,
      cell: new SphereGeometry(R, high ? 40 : 18, high ? 28 : 12),
      ribosomeGeo: new SphereGeometry(0.016, 6, 5),
    }
  }, [seed, high])

  const mats = useMemo(
    () => ({
      capsule: new MeshPhysicalMaterial({ color: '#f6d98a', transparent: true, opacity: 0.08, roughness: 0.6, depthWrite: false, emissive: '#f6d98a', emissiveIntensity: 0 }),
      wall: new MeshPhysicalMaterial({ color: '#e9b949', roughness: 0.3, clearcoat: 1, transparent: true, opacity: high ? 0.32 : 0.45, depthWrite: false, emissive: '#e9b949', emissiveIntensity: 0.05 }),
      membrane: new MeshStandardMaterial({ color: '#8a5a1c', transparent: true, opacity: 0.35, depthWrite: false, emissive: '#3a2408', emissiveIntensity: 0.3 }),
      nucleoid: new MeshStandardMaterial({ color: '#7fe3d4', emissive: '#1f6c62', emissiveIntensity: 0.6 }),
      ribosome: new MeshStandardMaterial({ color: '#d8669f', emissive: '#4a1030', emissiveIntensity: 0.6 }),
      septum: new MeshStandardMaterial({ color: '#f2c37a', emissive: '#a8701c', emissiveIntensity: 0.6, transparent: true, opacity: 0.8 }),
      rim: createRimGlowMaterial({ color: '#f2c37a', intensity: glow }),
    }),
    [high, glow],
  )
  const partMaterials = useMemo(
    () => ({ wall: [mats.wall], membrane: [mats.membrane], capsule: [mats.capsule], nucleoid: [mats.nucleoid], ribosomes: [mats.ribosome], septum: [mats.septum] }),
    [mats],
  )

  const group = useRef()
  const ribosomeRef = useRef()
  const rimRef = useRef()
  useLayoutEffect(() => {
    if (!ribosomeRef.current) return
    const d = new Object3D()
    parts.ribosomes.forEach((p, i) => {
      d.position.copy(p)
      d.updateMatrix()
      ribosomeRef.current.setMatrixAt(i, d.matrix)
    })
    ribosomeRef.current.instanceMatrix.needsUpdate = true
  }, [parts])
  useEffect(() => () => disposeAll(mats, [parts.cell, parts.ribosomeGeo], parts.nucleoids.map((n) => n.geo)), [mats, parts])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    // Non-motile: it only jiggles from being bumped by water molecules (Brownian motion).
    group.current.position.set(Math.sin(t * 1.7) * 0.015, Math.cos(t * 1.3) * 0.015, Math.sin(t * 2.1) * 0.01)
    const u = rimRef.current.material.uniforms.uIntensity
    u.value += (glow * (1 + highlight) - u.value) * 0.1
    pulseParts(partMaterials, focus, t)
  })

  return (
    <group {...props}>
      <group ref={group}>
        {high && (
          <>
            <instancedMesh ref={ribosomeRef} args={[parts.ribosomeGeo, mats.ribosome, parts.ribosomes.length]} />
            {parts.nucleoids.map(({ c, geo }, i) => (
              <mesh key={i} geometry={geo} position={c} material={mats.nucleoid} />
            ))}
            <mesh position={parts.centres[parts.dividing]} material={mats.septum}>
              <cylinderGeometry args={[R * 0.9, R * 0.9, 0.04, 32]} />
            </mesh>
          </>
        )}
        {parts.centres.map((c, i) => (
          <group key={i} position={c}>
            {high && <mesh geometry={parts.cell} scale={0.9} material={mats.membrane} renderOrder={1} />}
            <mesh geometry={parts.cell} material={mats.wall} renderOrder={2} />
            {high && <mesh geometry={parts.cell} scale={1.14} material={mats.capsule} renderOrder={3} />}
          </group>
        ))}
        {/* One glow outline per cell, drawn last */}
        <group>
          {parts.centres.map((c, i) => (
            <mesh key={i} ref={i === 0 ? rimRef : undefined} geometry={parts.cell} position={c} scale={1.02} material={mats.rim} renderOrder={4} />
          ))}
        </group>
      </group>
    </group>
  )
}
