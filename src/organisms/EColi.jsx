import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  BufferGeometry,
  CapsuleGeometry,
  Float32BufferAttribute,
  LineBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  Quaternion,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from 'three'
import { createRimGlowMaterial } from '../scene/materials/rimGlow.js'
import { createRng, helixCurve, sampleCapsuleSurface, sampleCapsuleVolume, tangledCurve } from './geometry.js'
import { disposeAll, pulseParts } from './parts.js'

import { ECOLI_SIZE } from './dimensions.js'

// Escherichia coli, built procedurally. All sizes are in µm.
// The model is built along the Y axis; the parent rotates it into place.

const UP = new Vector3(0, 1, 0)
const TAIL = new Vector3(0, -1, 0)

/**
 * Generates all the geometry once. `high` adds the internal structures and
 * fimbriae; the low-detail version is used for distant background cells.
 */
function buildGeometry({ seed, high }) {
  const rng = createRng(seed)
  const { radius: R, cylinderLength: H } = ECOLI_SIZE

  const envelope = new CapsuleGeometry(R, H, high ? 12 : 6, high ? 32 : 16)

  // Flagella: helical filaments about 20 nm thick and several µm long.
  // They emerge from points all over the cell (a "peritrichous" arrangement)
  // and trail behind it, as they do when E. coli swims.
  const flagella = []
  const flagellumCount = high ? 6 : 3
  while (flagella.length < flagellumCount) {
    const { point, normal } = sampleCapsuleSurface(rng, R, H)
    if (point.y > H * 0.25) continue // keep them off the leading end so they don't pass through the cell
    const direction = normal.clone().multiplyScalar(0.55).add(TAIL).normalize()
    const curve = helixCurve({
      length: 4.2 + rng() * 1.6,
      amplitude: 0.2, // helix ~0.4 µm across
      pitch: 2.3, // ~2.3 µm per turn
      phase: rng() * Math.PI * 2,
      points: high ? 90 : 40,
    })
    flagella.push({
      geometry: new TubeGeometry(curve, high ? 150 : 50, high ? 0.011 : 0.016, high ? 6 : 4, false),
      position: point.multiplyScalar(0.98),
      quaternion: new Quaternion().setFromUnitVectors(UP, direction),
      speed: 6 + rng() * 2,
    })
  }

  if (!high) return { envelope, flagella }

  // Inner membrane / cytoplasm boundary, slightly inside the envelope.
  const cytoplasm = new CapsuleGeometry(R * 0.86, H, 10, 28)

  // Nucleoid: the single circular chromosome, tightly coiled near the centre.
  const nucleoid = new TubeGeometry(
    tangledCurve(rng, { radius: R * 0.45, halfLength: H * 0.6, points: 70 }),
    420,
    0.014,
    5,
    false,
  )

  // Ribosomes: scattered through the cytoplasm. Real ones are about 20–25 nm
  // across; these are drawn a little larger so they stay visible.
  const ribosomeCount = 320
  const ribosomes = []
  for (let i = 0; i < ribosomeCount; i++) ribosomes.push(sampleCapsuleVolume(rng, R * 0.78, H))
  const ribosomeGeometry = new SphereGeometry(0.017, 8, 6)

  // Fimbriae: many short, thin, straight fibres over the surface.
  const fimbriaCount = 160
  const linePositions = []
  for (let i = 0; i < fimbriaCount; i++) {
    const { point, normal } = sampleCapsuleSurface(rng, R, H)
    normal.add(new Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).multiplyScalar(0.5)).normalize()
    const end = point.clone().addScaledVector(normal, 0.12 + rng() * 0.18)
    linePositions.push(point.x, point.y, point.z, end.x, end.y, end.z)
  }
  const fimbriae = new BufferGeometry()
  fimbriae.setAttribute('position', new Float32BufferAttribute(linePositions, 3))

  return { envelope, flagella, cytoplasm, nucleoid, ribosomes, ribosomeGeometry, fimbriae }
}

/**
 * @param detail     'high' (interactive specimen) or 'low' (background)
 * @param highlight  0 = normal, higher = brighter outline (hover/selection)
 * @param glow       base outline brightness (dimmer for distant cells)
 */
export default function EColi({ detail = 'high', seed = 7, highlight = 0, glow = 1, focus = null, ...props }) {
  const high = detail === 'high'
  const parts = useMemo(() => buildGeometry({ seed, high }), [seed, high])
  const mats = useMemo(
    () => ({
      nucleoid: new MeshStandardMaterial({ color: '#f3c47a', emissive: '#8a5512', emissiveIntensity: 0.7, roughness: 0.5 }),
      ribosome: new MeshStandardMaterial({ color: '#d8669f', emissive: '#4a1030', emissiveIntensity: 0.6, roughness: 0.5 }),
      cytoplasm: new MeshStandardMaterial({ color: '#2a7a70', emissive: '#5fe0cc', emissiveIntensity: 0, transparent: true, opacity: 0.12, depthWrite: false }),
      membrane: new MeshStandardMaterial({ color: '#1f5f5a', emissive: '#0c2c2a', emissiveIntensity: 1, transparent: true, opacity: 0.45, depthWrite: false, roughness: 0.6 }),
      fimbriae: new LineBasicMaterial({ color: '#a9e3d6', transparent: true, opacity: 0.35 }),
      flagella: new MeshStandardMaterial({ color: '#b4d6e2', emissive: '#16323b', emissiveIntensity: 1, roughness: 0.5 }),
      wall: new MeshStandardMaterial({ color: '#6fc0a8', emissive: '#2a6a5a', emissiveIntensity: 0.1, transparent: true, opacity: 0.12, depthWrite: false }),
      // Lab-made colours: real bacteria are nearly colourless.
      outerMembrane: new MeshPhysicalMaterial({
        color: '#86d9c6',
        emissive: '#5fe0cc',
        emissiveIntensity: 0,
        roughness: 0.25,
        clearcoat: 1,
        clearcoatRoughness: 0.15,
        transparent: true,
        opacity: high ? 0.26 : 0.22,
        depthWrite: false,
      }),
      rim: createRimGlowMaterial({ color: '#6fe6d2', intensity: glow }),
    }),
    [high, glow],
  )
  // Materials grouped by the structure they belong to (for highlighting labels).
  const partMaterials = useMemo(
    () => ({
      outerMembrane: [mats.outerMembrane],
      cellWall: [mats.wall],
      cellMembrane: [mats.membrane],
      cytoplasm: [mats.cytoplasm],
      ribosomes: [mats.ribosome],
      nucleoid: [mats.nucleoid],
      flagella: [mats.flagella],
      fimbriae: [mats.fimbriae],
    }),
    [mats],
  )
  const flagellumRefs = useRef([])
  const ribosomeRef = useRef()
  const rimRef = useRef()

  // Place the ribosome instances once.
  useEffect(() => {
    const mesh = ribosomeRef.current
    if (!mesh || !parts.ribosomes) return
    const dummy = new Object3D()
    parts.ribosomes.forEach((p, i) => {
      dummy.position.copy(p)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  }, [parts])

  // Free GPU memory if the model is removed.
  useEffect(
    () => () => {
      Object.values(parts).forEach((p) => p?.dispose?.())
      parts.flagella.forEach((f) => f.geometry.dispose())
      disposeAll(mats)
    },
    [parts, mats],
  )

  useFrame(({ clock }, dt) => {
    // Spin each flagellum around its own axis. A rigid rotating helix looks
    // like a wave travelling along it, which is how flagella push the cell.
    flagellumRefs.current.forEach((mesh, i) => {
      if (mesh) mesh.rotation.y += dt * parts.flagella[i].speed
    })
    // Ease the outline brightness towards its target.
    const u = rimRef.current.material.uniforms.uIntensity
    u.value += (glow * (1 + highlight) - u.value) * Math.min(dt * 6, 1)
    pulseParts(partMaterials, focus, clock.elapsedTime)
  })

  return (
    <group {...props}>
      {/* Internal structures (drawn first, opaque) */}
      {high && (
        <>
          <mesh geometry={parts.nucleoid} material={mats.nucleoid} />
          <instancedMesh ref={ribosomeRef} args={[parts.ribosomeGeometry, mats.ribosome, parts.ribosomes.length]} />
          <mesh geometry={parts.cytoplasm} scale={0.97} material={mats.cytoplasm} renderOrder={1} />
          <mesh geometry={parts.cytoplasm} material={mats.membrane} renderOrder={1} />
          <lineSegments geometry={parts.fimbriae} material={mats.fimbriae} />
          {/* Thin peptidoglycan wall just inside the outer membrane */}
          <mesh geometry={parts.envelope} scale={0.965} material={mats.wall} renderOrder={2} />
        </>
      )}

      {/* Flagella */}
      {parts.flagella.map((f, i) => (
        <group key={i} position={f.position} quaternion={f.quaternion}>
          <mesh ref={(m) => (flagellumRefs.current[i] = m)} geometry={f.geometry} material={mats.flagella} />
        </group>
      ))}

      {/* Outer membrane: glossy, translucent, so the inside shows through */}
      <mesh geometry={parts.envelope} material={mats.outerMembrane} renderOrder={2} />

      {/* Glowing outline */}
      <mesh ref={rimRef} geometry={parts.envelope} material={mats.rim} scale={1.015} renderOrder={3} />
    </group>
  )
}
