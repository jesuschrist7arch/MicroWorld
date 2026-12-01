import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CatmullRomCurve3, IcosahedronGeometry, LatheGeometry, MeshPhysicalMaterial, MeshStandardMaterial, TubeGeometry, Vector2, Vector3 } from 'three'
import { createRimGlowMaterial } from '../scene/materials/rimGlow.js'
import { createRng, tangledCurve } from './geometry.js'
import { disposeAll, pulseParts } from './parts.js'

// Bacteriophage T4, at real size in µm (it is shown magnified in the scene).
// Head: elongated icosahedron about 120 nm long and 86 nm wide.
// Tail: contractile sheath around a hollow tube, ending in a hexagonal baseplate
// with six long, kinked tail fibres. Built along Y with the head at the top.
const HEAD_W = 0.086
const HEAD_L = 0.12
const SHEATH_TOP = 0.0
const SHEATH_BOTTOM = -0.1
const SHEATH_R = 0.012

function sheathGeometry() {
  // Ridged outline: the sheath is made of stacked rings of protein.
  const pts = [new Vector2(0.004, SHEATH_TOP)]
  const rings = 22
  for (let i = 0; i <= rings; i++) {
    const y = SHEATH_TOP + ((SHEATH_BOTTOM - SHEATH_TOP) * i) / rings
    pts.push(new Vector2(i % 2 ? SHEATH_R : SHEATH_R * 0.86, y))
  }
  pts.push(new Vector2(0.004, SHEATH_BOTTOM))
  return new LatheGeometry(pts.reverse(), 16)
}

function fibreGeometry(angle, kink) {
  // Proximal half goes up and out from the baseplate; the distal half bends down.
  const dir = new Vector3(Math.cos(angle), 0, Math.sin(angle))
  const start = dir.clone().multiplyScalar(0.022).setY(SHEATH_BOTTOM - 0.008)
  const knee = dir.clone().multiplyScalar(0.07 + kink).setY(SHEATH_BOTTOM + 0.035)
  const tip = dir.clone().multiplyScalar(0.1 + kink).setY(SHEATH_BOTTOM - 0.06)
  const curve = new CatmullRomCurve3([start, start.clone().lerp(knee, 0.5), knee, knee.clone().lerp(tip, 0.5), tip], false, 'catmullrom', 0.1)
  return new TubeGeometry(curve, 24, 0.0022, 5, false)
}

export default function T4({ detail = 'high', seed = 5, highlight = 0, glow = 1, focus = null, ...props }) {
  const high = detail === 'high'
  const parts = useMemo(() => {
    const rng = createRng(seed)
    return {
      head: new IcosahedronGeometry(HEAD_W / 2, 0),
      sheath: sheathGeometry(),
      fibres: Array.from({ length: 6 }, (_, i) => fibreGeometry((i / 6) * Math.PI * 2 + 0.3, 0.004 * (rng() - 0.5))),
      dna: high ? new TubeGeometry(tangledCurve(rng, { radius: HEAD_W * 0.33, halfLength: HEAD_L * 0.36, points: 60 }), 400, 0.0018, 4, false) : null,
    }
  }, [seed, high])

  const mats = useMemo(
    () => ({
      head: new MeshPhysicalMaterial({ color: '#f2a0a0', roughness: 0.25, clearcoat: 1, flatShading: true, transparent: true, opacity: high ? 0.45 : 0.7, depthWrite: false, emissive: '#f28f8f', emissiveIntensity: 0.08 }),
      dna: new MeshStandardMaterial({ color: '#7fe3d4', emissive: '#1f6c62', emissiveIntensity: 0.7 }),
      collar: new MeshStandardMaterial({ color: '#d9c3c3', roughness: 0.4, emissive: '#5a2f2f', emissiveIntensity: 0.1 }),
      sheath: new MeshStandardMaterial({ color: '#e8b0a0', roughness: 0.35, emissive: '#6a2f2a', emissiveIntensity: 0.15 }),
      baseplate: new MeshStandardMaterial({ color: '#f2c37a', roughness: 0.4, flatShading: true, emissive: '#7a4a10', emissiveIntensity: 0.15 }),
      fibres: new MeshStandardMaterial({ color: '#f6e2d4', roughness: 0.5, emissive: '#5a3a2a', emissiveIntensity: 0.15 }),
      rim: createRimGlowMaterial({ color: '#f28f8f', intensity: glow, power: 2 }),
    }),
    [high, glow],
  )
  const partMaterials = useMemo(
    () => ({ head: [mats.head], dna: [mats.dna], collar: [mats.collar], sheath: [mats.sheath], baseplate: [mats.baseplate], fibres: [mats.fibres] }),
    [mats],
  )
  useEffect(() => () => disposeAll(mats, Object.values(parts).flat()), [mats, parts])

  const fibreGroup = useRef()
  const rimRef = useRef()
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    // Tail fibres flex slightly, as if feeling for a host cell.
    fibreGroup.current.children.forEach((f, i) => {
      f.rotation.y = Math.sin(t * 0.9 + i) * 0.06
    })
    const u = rimRef.current.material.uniforms.uIntensity
    u.value += (glow * (1 + highlight) - u.value) * 0.1
    pulseParts(partMaterials, focus, t)
  })

  const headY = HEAD_L / 2 + 0.012
  return (
    <group {...props}>
      {/* Head with DNA packed inside */}
      <group position-y={headY}>
        {high && <mesh geometry={parts.dna} material={mats.dna} />}
        <mesh geometry={parts.head} scale={[1, HEAD_L / HEAD_W, 1]} material={mats.head} renderOrder={2} />
        <mesh ref={rimRef} geometry={parts.head} scale={[1.03, (HEAD_L / HEAD_W) * 1.03, 1.03]} material={mats.rim} renderOrder={3} />
      </group>
      {/* Neck and collar */}
      <mesh position-y={0.006} material={mats.collar}>
        <cylinderGeometry args={[0.018, 0.014, 0.012, 16]} />
      </mesh>
      {/* Contractile sheath around the tail tube */}
      <mesh geometry={parts.sheath} material={mats.sheath} />
      {/* Baseplate */}
      <mesh position-y={SHEATH_BOTTOM - 0.005} material={mats.baseplate}>
        <cylinderGeometry args={[0.026, 0.022, 0.012, 6]} />
      </mesh>
      {/* Short tail spikes under the baseplate */}
      {high &&
        Array.from({ length: 6 }, (_, i) => {
          const a = (i / 6) * Math.PI * 2
          return (
            <mesh key={i} position={[Math.cos(a) * 0.014, SHEATH_BOTTOM - 0.016, Math.sin(a) * 0.014]} material={mats.fibres}>
              <cylinderGeometry args={[0.0015, 0.003, 0.012, 5]} />
            </mesh>
          )
        })}
      {/* Six long tail fibres */}
      <group ref={fibreGroup}>
        {parts.fibres.map((g, i) => (
          <mesh key={i} geometry={g} material={mats.fibres} />
        ))}
      </group>
    </group>
  )
}
