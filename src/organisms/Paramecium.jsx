import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CylinderGeometry, InstancedBufferAttribute, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, Quaternion, SphereGeometry, Vector3 } from 'three'
import { createRimGlowMaterial } from '../scene/materials/rimGlow.js'
import { useStore } from '../state/store.js'
import { createRng } from './geometry.js'
import { disposeAll, pulseParts } from './parts.js'

// Paramecium caudatum: a slipper-shaped ciliate about 220 µm long. Sizes in µm;
// built along Y with the front (anterior) at +Y and the oral groove on the +X side.
const LENGTH = 110 // half-length
const WIDTH = 30
const DEPTH = 22
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

function bodyGeometry(segments) {
  const g = new SphereGeometry(1, segments, Math.round(segments * 0.75))
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const y = p.getY(i)
    const z = p.getZ(i)
    // Narrower towards the rear ("caudatum" = tailed).
    const taper = 0.62 + 0.38 * smooth(-1, -0.1, y)
    let X = x * WIDTH * taper
    // The oral groove: a long dip in the side of the body.
    X -= 8 * Math.exp(-(((y - 0.05) / 0.28) ** 2)) * smooth(0.25, 0.9, x)
    p.setXYZ(i, X, y * LENGTH, z * DEPTH * taper)
  }
  g.computeVertexNormals()
  return g
}

// Stands each instance on the body surface, pointing outwards (tilted back by
// `tiltBack`) and sunk `inset` µm below the surface.
const UP = new Vector3(0, 1, 0)
function placeOnSurface(mesh, list, tiltBack, inset) {
  if (!mesh) return
  const d = new Object3D()
  const q = new Quaternion()
  list.forEach(({ p, n }, i) => {
    const dir = n.clone().add(new Vector3(0, -tiltBack, 0)).normalize()
    d.position.copy(p).addScaledVector(n, -inset)
    d.quaternion.copy(q.setFromUnitVectors(UP, dir))
    d.updateMatrix()
    mesh.setMatrixAt(i, d.matrix)
  })
  mesh.instanceMatrix.needsUpdate = true
}

// Cilia are animated on the GPU: each one bends with a wave whose timing depends
// on its position along the body, which makes "metachronal" waves ripple from front to back.
function ciliaMaterial() {
  const uniforms = { uTime: { value: 0 } }
  const m = new MeshStandardMaterial({ color: '#a9c6e0', roughness: 0.6, transparent: true, opacity: 0.7, emissive: '#2a3a6a', emissiveIntensity: 0.4 })
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime
    shader.vertexShader =
      'attribute float aPhase;\nuniform float uTime;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float k = transformed.y / 10.0;
        transformed.x += sin(uTime * 7.0 - aPhase) * k * k * 4.0;
        transformed.z += cos(uTime * 7.0 - aPhase) * k * k * 1.2;`,
      )
  }
  m.userData.uniforms = uniforms
  return m
}

export default function Paramecium({ detail = 'high', seed = 21, highlight = 0, glow = 1, focus = null, still = false, ...props }) {
  const high = detail === 'high'
  const lowGpu = useStore((s) => s.quality === 'low')
  const parts = useMemo(() => {
    const rng = createRng(seed)
    const body = bodyGeometry(high ? 64 : 28)
    const pos = body.attributes.position
    const nor = body.attributes.normal

    // Sample surface points for cilia and trichocysts.
    const surface = (count) =>
      Array.from({ length: count }, () => {
        const i = Math.floor(rng() * pos.count)
        return { p: new Vector3().fromBufferAttribute(pos, i), n: new Vector3().fromBufferAttribute(nor, i) }
      })

    const ciliaGeo = new CylinderGeometry(0.15, 0.28, 10, 3, 4).translate(0, 5, 0)
    const cilia = high ? surface(lowGpu ? 450 : 900) : []
    ciliaGeo.setAttribute('aPhase', new InstancedBufferAttribute(new Float32Array(cilia.map(({ p }) => p.y * 0.06 + rng() * 0.3)), 1))
    const trichocysts = high ? surface(160) : []

    const foodVacuoles = [
      { p: new Vector3(6, -35, 4), r: 6 }, // the one the label points to
      ...Array.from({ length: 6 }, () => ({
        p: new Vector3((rng() - 0.5) * 24, (rng() - 0.5) * 140, (rng() - 0.5) * 16),
        r: 4 + rng() * 3,
      })),
    ]
    return { body, cilia, ciliaGeo, trichocysts, foodVacuoles, sphere: new SphereGeometry(1, 20, 14), rod: new CylinderGeometry(0.5, 0.5, 4, 4) }
  }, [seed, high, lowGpu])

  const mats = useMemo(
    () => ({
      pellicle: new MeshPhysicalMaterial({ color: '#b9d6e0', roughness: 0.35, clearcoat: 0.6, transparent: true, opacity: high ? 0.28 : 0.45, depthWrite: false, emissive: '#a99cf2', emissiveIntensity: 0.06 }),
      cytoplasm: new MeshStandardMaterial({ color: '#43507a', transparent: true, opacity: 0.25, depthWrite: false, emissive: '#1a1f3a', emissiveIntensity: 0.3 }),
      cilia: ciliaMaterial(),
      macronucleus: new MeshStandardMaterial({ color: '#8f7ee8', roughness: 0.4, emissive: '#3a2a8a', emissiveIntensity: 0.5 }),
      micronucleus: new MeshStandardMaterial({ color: '#d9a0f2', emissive: '#6a2a8a', emissiveIntensity: 0.6 }),
      vacuole: new MeshPhysicalMaterial({ color: '#bff2ff', transparent: true, opacity: 0.6, roughness: 0.1, emissive: '#3a9ab0', emissiveIntensity: 0.5 }),
      food: new MeshStandardMaterial({ color: '#c99a5a', roughness: 0.5, emissive: '#5a3a10', emissiveIntensity: 0.4 }),
      oral: new MeshStandardMaterial({ color: '#2a2f55', roughness: 0.6, emissive: '#5a4ab0', emissiveIntensity: 0.3 }),
      trichocyst: new MeshStandardMaterial({ color: '#e8e2ff', emissive: '#5a4a8a', emissiveIntensity: 0.3 }),
      rim: createRimGlowMaterial({ color: '#a99cf2', intensity: glow, power: 2.6 }),
    }),
    [high, glow],
  )
  const partMaterials = useMemo(
    () => ({
      pellicle: [mats.pellicle],
      cilia: [mats.cilia],
      macronucleus: [mats.macronucleus],
      micronucleus: [mats.micronucleus],
      contractileVacuole: [mats.vacuole],
      foodVacuoles: [mats.food],
      oralGroove: [mats.oral],
      trichocysts: [mats.trichocyst],
    }),
    [mats],
  )
  useEffect(() => () => disposeAll(mats, [parts.body, parts.ciliaGeo, parts.sphere, parts.rod]), [mats, parts])

  const ciliaRef = useRef()
  const trichRef = useRef()
  useLayoutEffect(() => {
    placeOnSurface(ciliaRef.current, parts.cilia, 0.5, 0.5)
    placeOnSurface(trichRef.current, parts.trichocysts, 0, 3)
  }, [parts])

  const spin = useRef()
  const cv = useRef([])
  const rimRef = useRef()
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime
    // Paramecia rotate around their long axis as they swim.
    if (still) spin.current.rotation.y *= 0.9
    else spin.current.rotation.y += dt * 0.35
    if (ciliaRef.current) ciliaRef.current.material.userData.uniforms.uTime.value = t
    // The two contractile vacuoles fill and empty in turn.
    cv.current.forEach((g, i) => {
      if (!g) return
      const fill = 0.5 + 0.5 * Math.sin(t * 0.7 + i * Math.PI)
      g.children[0].scale.setScalar(3 + 5 * fill)
    })
    const u = rimRef.current.material.uniforms.uIntensity
    u.value += (glow * (1 + highlight) - u.value) * 0.1
    pulseParts(partMaterials, focus, t)
  })

  return (
    <group {...props}>
      <group ref={spin}>
        {high && (
          <>
            <mesh geometry={parts.sphere} scale={[22, 14, 12]} position={[-4, 6, 0]} material={mats.macronucleus} />
            <mesh geometry={parts.sphere} scale={4.5} position={[10, 18, 5]} material={mats.micronucleus} />
            {parts.foodVacuoles.map(({ p, r }, i) => (
              <mesh key={i} geometry={parts.sphere} scale={r} position={p} material={mats.food} />
            ))}
            {/* Oral groove leading into the cell mouth */}
            <mesh position={[18, 2, 0]} rotation-z={Math.PI / 2} material={mats.oral}>
              <coneGeometry args={[7, 18, 16, 1, true]} />
            </mesh>
            {/* Contractile vacuoles with radiating canals, front and back */}
            {[62, -60].map((y, i) => (
              <group key={y} ref={(g) => (cv.current[i] = g)} position={[-14, y, 6]}>
                <mesh geometry={parts.sphere} material={mats.vacuole} />
                {Array.from({ length: 6 }, (_, k) => (
                  <mesh key={k} rotation-z={(k / 6) * Math.PI * 2} material={mats.vacuole}>
                    <cylinderGeometry args={[1, 0.6, 22, 5]} />
                  </mesh>
                ))}
              </group>
            ))}
            <instancedMesh ref={trichRef} args={[parts.rod, mats.trichocyst, parts.trichocysts.length]} />
            <instancedMesh ref={ciliaRef} args={[parts.ciliaGeo, mats.cilia, parts.cilia.length]} frustumCulled={false} />
            <mesh geometry={parts.body} scale={0.93} material={mats.cytoplasm} renderOrder={1} />
          </>
        )}
        <mesh geometry={parts.body} material={mats.pellicle} renderOrder={2} />
        <mesh ref={rimRef} geometry={parts.body} scale={1.015} material={mats.rim} renderOrder={3} />
      </group>
    </group>
  )
}
