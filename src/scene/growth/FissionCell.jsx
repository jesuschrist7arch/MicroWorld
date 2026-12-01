import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BufferAttribute, BufferGeometry, CapsuleGeometry, DoubleSide, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, SphereGeometry, TubeGeometry } from 'three'
import { useStore } from '../../state/store.js'
import { createRimGlowMaterial } from '../materials/rimGlow.js'
import { createRng, tangledCurve } from '../../organisms/geometry.js'
import { disposeAll } from '../../organisms/parts.js'
import { advanceFission, fission } from './fissionState.js'

// An E. coli cell dividing by binary fission. Sizes in µm; built along Y, then
// laid on its side. The cell outline is rebuilt every frame so it can lengthen
// and pinch in the middle.
const R = 0.42
const RINGS = 64
const SEGMENTS = 32
const RIBOSOMES = 360

const ease = (x) => {
  const t = Math.min(1, Math.max(0, x))
  return t * t * (3 - 2 * t)
}
const span = (t, a, b) => ease((t - a) / (b - a))
const lerp = (a, b, k) => a + (b - a) * k

/** Shape of the cell at timeline position t. */
function shapeAt(t) {
  const length = t < 0.22 ? lerp(2.1, 2.6, span(t, 0, 0.22)) : t < 0.45 ? lerp(2.6, 3.0, span(t, 0.22, 0.45)) : lerp(3.0, 4.0, span(t, 0.45, 0.62))
  const pinch = span(t, 0.64, 0.82) * 0.97 // how far the septum has closed
  const apart = span(t, 0.82, 1) // how far the daughters have moved apart
  return { length, pinch, apart }
}

/** Radius of the cell outline at height y. */
function radiusAt(y, half, pinch) {
  const flat = half - R
  const a = Math.abs(y)
  const base = a <= flat ? R : Math.sqrt(Math.max(R * R - (a - flat) ** 2, 0))
  return base * (1 - pinch * Math.exp(-((y / (R * 0.9)) ** 2)))
}

/** A capsule-shaped surface whose vertices we can move each frame. */
function deformableCell() {
  const verts = (RINGS + 1) * (SEGMENTS + 1)
  const s = new Float32Array(verts) // position along the cell, -1..1
  const a = new Float32Array(verts) // angle around it
  const index = []
  for (let i = 0; i <= RINGS; i++) {
    for (let j = 0; j <= SEGMENTS; j++) {
      const k = i * (SEGMENTS + 1) + j
      s[k] = (i / RINGS) * 2 - 1
      a[k] = (j / SEGMENTS) * Math.PI * 2
      if (i < RINGS && j < SEGMENTS) {
        const b = k + SEGMENTS + 1
        index.push(k, b, k + 1, b, b + 1, k + 1)
      }
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(verts * 3), 3))
  g.setIndex(index)
  g.userData = { s, a }
  return g
}

/** A flat ring (annulus) whose inner edge we can move: the septum growing inwards. */
function annulus(segments = 48) {
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array((segments + 1) * 2 * 3), 3))
  const index = []
  for (let j = 0; j < segments; j++) {
    const a = j * 2
    index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3)
  }
  g.setIndex(index)
  g.userData.segments = segments
  return g
}

function updateAnnulus(g, inner, outer) {
  const p = g.attributes.position
  const n = g.userData.segments
  for (let j = 0; j <= n; j++) {
    const a = (j / n) * Math.PI * 2
    p.setXYZ(j * 2, outer * Math.cos(a), 0, outer * Math.sin(a))
    p.setXYZ(j * 2 + 1, inner * Math.cos(a), 0, inner * Math.sin(a))
  }
  p.needsUpdate = true
  g.computeBoundingSphere()
}

function updateCell(g, length, pinch) {
  const { s, a } = g.userData
  const p = g.attributes.position
  const half = length / 2
  for (let k = 0; k < s.length; k++) {
    // Spread rings more densely near the ends so the rounded caps stay smooth.
    const u = Math.sign(s[k]) * Math.sin((Math.abs(s[k]) * Math.PI) / 2)
    const y = u * half
    const r = radiusAt(y, half, pinch)
    p.setXYZ(k, r * Math.cos(a[k]), y, r * Math.sin(a[k]))
  }
  p.needsUpdate = true
  g.computeVertexNormals()
  g.computeBoundingSphere()
}

// Fades and glows: the new DNA copy fades in, DNA glows while it's being copied,
// and the Z ring and septum fade in as division starts.
function tintMaterials(mats, { copy, replicating, ringOn, pinch, time }) {
  mats.dnaB.opacity = copy
  mats.dnaA.emissiveIntensity = mats.dnaB.emissiveIntensity = replicating ? 0.9 + 0.5 * Math.sin(time * 5) : 0.7
  mats.zring.opacity = ringOn
  mats.zring.emissiveIntensity = 1.0 + 0.5 * Math.sin(time * 4)
  mats.septum.opacity = 0.6 * Math.min(1, pinch * 3)
}

export default function FissionCell() {
  const parts = useMemo(() => {
    const rng = createRng(11)
    // Ribosomes in "cell coordinates": position along the cell (-1..1) and around it,
    // so they stretch with the cell as it grows.
    const ribosomes = Array.from({ length: RIBOSOMES }, () => ({
      s: (rng() * 2 - 1) * 0.92,
      r: Math.sqrt(rng()) * 0.72,
      a: rng() * Math.PI * 2,
    }))
    const dna = new TubeGeometry(tangledCurve(rng, { radius: R * 0.42, halfLength: 0.42, points: 60 }), 360, 0.014, 5, false)
    return {
      cell: deformableCell(),
      septum: annulus(),
      daughter: new CapsuleGeometry(R, 2.0 - 2 * R, 12, 32),
      dna,
      ribosomes,
      ribosomeGeo: new SphereGeometry(0.017, 6, 5),
    }
  }, [])

  const mats = useMemo(
    () => ({
      envelope: new MeshPhysicalMaterial({ color: '#86d9c6', roughness: 0.25, clearcoat: 1, transparent: true, opacity: 0.26, depthWrite: false }),
      membrane: new MeshStandardMaterial({ color: '#1f5f5a', emissive: '#0c2c2a', transparent: true, opacity: 0.42, depthWrite: false }),
      dnaA: new MeshStandardMaterial({ color: '#f3c47a', emissive: '#8a5512', emissiveIntensity: 0.7 }),
      dnaB: new MeshStandardMaterial({ color: '#f3c47a', emissive: '#8a5512', emissiveIntensity: 0.7, transparent: true }),
      ribosome: new MeshStandardMaterial({ color: '#d8669f', emissive: '#4a1030', emissiveIntensity: 0.6 }),
      zring: new MeshStandardMaterial({ color: '#f2c37a', emissive: '#f2a64a', emissiveIntensity: 1.2, transparent: true }),
      septum: new MeshStandardMaterial({ color: '#5fe0cc', emissive: '#2a8a7a', emissiveIntensity: 0.6, transparent: true, opacity: 0.55, side: DoubleSide, depthWrite: false }),
      rim: createRimGlowMaterial({ color: '#6fe6d2', intensity: 1.4 }),
    }),
    [],
  )
  useEffect(() => () => disposeAll(mats, [parts.cell, parts.septum, parts.daughter, parts.dna, parts.ribosomeGeo]), [mats, parts])

  const refs = useRef({})
  const set = (key) => (obj) => (refs.current[key] = obj)
  const dummy = useMemo(() => new Object3D(), [])

  useLayoutEffect(() => {
    updateCell(parts.cell, 2.1, 0)
    updateAnnulus(parts.septum, R, R)
  }, [parts])

  useFrame(({ clock }, dt) => {
    const { growth } = useStore.getState()
    if (growth.playing && advanceFission(dt, growth.speed)) {
      useStore.getState().setGrowth({ playing: false })
      useStore.getState().markProgress('fission')
    }
    const t = fission.t
    const time = clock.elapsedTime
    const { length, pinch, apart } = shapeAt(t)
    const r = refs.current
    const split = t >= 0.82

    // Mother cell outline, or two daughters once the septum has closed.
    r.mother.visible = !split
    r.daughters.visible = split
    if (!split) updateCell(parts.cell, length, pinch)
    const offset = 1.0 + apart * 0.7
    r.left.position.y = -offset
    r.right.position.y = offset
    r.left.rotation.z = apart * 0.12
    r.right.rotation.z = -apart * 0.12

    // Chromosomes: one copy, then a second appears during replication, then they move apart.
    const copy = span(t, 0.24, 0.42)
    const sep = t < 0.45 ? span(t, 0.3, 0.45) * 0.35 : lerp(0.35, 1.0, span(t, 0.45, 0.62))
    const pos = split ? offset : sep
    r.dnaA.position.y = -pos
    r.dnaB.position.y = pos
    r.dnaB.scale.setScalar(0.4 + 0.6 * copy)
    r.dnaB.visible = copy > 0.01

    // Z ring and septum during division.
    const half = length / 2
    const waist = radiusAt(0, half, pinch)
    const ringOn = span(t, 0.6, 0.66) * (split ? 0 : 1)
    r.zring.visible = ringOn > 0.01
    r.zring.scale.setScalar(Math.max(waist * 0.93, 0.02) / R)
    r.septum.visible = !split && pinch > 0.02
    tintMaterials(mats, { copy, replicating: t > 0.22 && t < 0.45, ringOn, pinch, time })
    // The septum grows inwards from the pinching wall.
    const outer = waist * 0.97
    updateAnnulus(parts.septum, outer * Math.max(0.04, 1 - pinch * 1.6), outer)

    // Ribosomes: more of them as the cell grows, stretched along with it.
    const visibleCount = Math.round(lerp(180, RIBOSOMES, span(t, 0, 0.62)))
    r.ribosomes.count = visibleCount
    const inner = half - R * 0.6
    parts.ribosomes.forEach((rb, i) => {
      if (i >= visibleCount) return
      let y = rb.s * inner
      if (split) {
        const side = rb.s < 0 ? -1 : 1
        y = side * offset + (rb.s - side * 0.5) * 1.5
      }
      const rr = rb.r * radiusAt(y, half, split ? 0 : pinch)
      dummy.position.set(rr * Math.cos(rb.a), y, rr * Math.sin(rb.a))
      dummy.updateMatrix()
      r.ribosomes.setMatrixAt(i, dummy.matrix)
    })
    r.ribosomes.instanceMatrix.needsUpdate = true
  })

  return (
    <group rotation={[0.1, 0, -Math.PI / 2]}>
      <instancedMesh ref={set('ribosomes')} args={[parts.ribosomeGeo, mats.ribosome, RIBOSOMES]} frustumCulled={false} />
      <mesh ref={set('dnaA')} geometry={parts.dna} material={mats.dnaA} />
      <mesh ref={set('dnaB')} geometry={parts.dna} material={mats.dnaB} rotation-y={1.7} />

      {/* Z ring (FtsZ) and the inward-growing septum */}
      <mesh ref={set('zring')} rotation-x={Math.PI / 2} material={mats.zring}>
        <torusGeometry args={[R, 0.035, 10, 48]} />
      </mesh>
      <mesh ref={set('septum')} geometry={parts.septum} material={mats.septum} visible={false} />

      {/* Mother cell */}
      <group ref={set('mother')}>
        <mesh geometry={parts.cell} scale={[0.86, 0.97, 0.86]} material={mats.membrane} renderOrder={1} />
        <mesh geometry={parts.cell} material={mats.envelope} renderOrder={2} />
        <mesh geometry={parts.cell} scale={1.015} material={mats.rim} renderOrder={3} />
      </group>

      {/* Daughter cells */}
      <group ref={set('daughters')} visible={false}>
        {['left', 'right'].map((side) => (
          <group key={side} ref={set(side)}>
            <mesh geometry={parts.daughter} scale={[0.86, 0.97, 0.86]} material={mats.membrane} renderOrder={1} />
            <mesh geometry={parts.daughter} material={mats.envelope} renderOrder={2} />
            <mesh geometry={parts.daughter} scale={1.015} material={mats.rim} renderOrder={3} />
          </group>
        ))}
      </group>
    </group>
  )
}
