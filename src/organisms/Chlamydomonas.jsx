import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CylinderGeometry, LatheGeometry, MeshPhysicalMaterial, MeshStandardMaterial, SphereGeometry, Vector2 } from 'three'
import { createRimGlowMaterial } from '../scene/materials/rimGlow.js'
import { disposeAll, pulseParts } from './parts.js'

// Chlamydomonas reinhardtii: a green alga about 10 µm long with two flagella.
// Sizes in µm; built along Y with the front (and the flagella) at +Y.
const BODY = [4, 5, 4]
const SEGMENTS = 10
const SEG_LEN = 1.2 // 10 × 1.2 µm ≈ 12 µm flagella, a little longer than the cell

function chloroplastGeometry() {
  // A cup: up the outside of the cell, over the rim, and back down the inside.
  const pts = []
  const top = Math.asin(1.5 / 4.6)
  for (let i = 0; i <= 16; i++) {
    const a = -Math.PI / 2 + ((top + Math.PI / 2) * i) / 16
    pts.push(new Vector2(3.65 * Math.cos(a), 4.6 * Math.sin(a)))
  }
  const innerTop = Math.asin(1.5 / 3.0)
  for (let i = 16; i >= 0; i--) {
    const a = -Math.PI / 2 + ((innerTop + Math.PI / 2) * i) / 16
    pts.push(new Vector2(2.3 * Math.cos(a), -1.2 + 3.0 * Math.sin(a) * 0.9 + 0.2))
  }
  return new LatheGeometry(pts, 40)
}

export default function Chlamydomonas({ detail = 'high', highlight = 0, glow = 1, focus = null, still = false, ...props }) {
  const high = detail === 'high'
  const segments = high ? SEGMENTS : 4
  const segLen = (SEG_LEN * SEGMENTS) / segments
  const parts = useMemo(
    () => ({
      sphere: new SphereGeometry(1, high ? 40 : 20, high ? 28 : 14),
      cup: chloroplastGeometry(),
      // Shared by every flagellum segment, so the model creates them once.
      segment: new CylinderGeometry(0.12, 0.13, SEG_LEN * 1.1, 6).translate(0, SEG_LEN / 2, 0),
      joint: new SphereGeometry(0.13, 6, 5),
    }),
    [high],
  )
  const mats = useMemo(
    () => ({
      wall: new MeshPhysicalMaterial({ color: '#cfeec0', roughness: 0.3, clearcoat: 0.8, transparent: true, opacity: high ? 0.2 : 0.35, depthWrite: false, emissive: '#8fdc7a', emissiveIntensity: 0.04 }),
      chloroplast: new MeshStandardMaterial({ color: '#3f9a3a', roughness: 0.55, emissive: '#1f5a1a', emissiveIntensity: 0.45, side: 2 }),
      pyrenoid: new MeshStandardMaterial({ color: '#d9f2a0', roughness: 0.4, emissive: '#5a7a1a', emissiveIntensity: 0.4 }),
      eyespot: new MeshStandardMaterial({ color: '#f25a2a', emissive: '#c83a10', emissiveIntensity: 0.8 }),
      nucleus: new MeshStandardMaterial({ color: '#8fa0e8', transparent: true, opacity: 0.85, emissive: '#2a3a8a', emissiveIntensity: 0.4 }),
      vacuole: new MeshPhysicalMaterial({ color: '#bff2ff', transparent: true, opacity: 0.6, emissive: '#3a9ab0', emissiveIntensity: 0.5 }),
      flagella: new MeshStandardMaterial({ color: '#e6f6d8', roughness: 0.4, emissive: '#3a5a2a', emissiveIntensity: 0.35 }),
      rim: createRimGlowMaterial({ color: '#8fdc7a', intensity: glow }),
    }),
    [high, glow],
  )
  const partMaterials = useMemo(
    () => ({
      wall: [mats.wall],
      chloroplast: [mats.chloroplast],
      pyrenoid: [mats.pyrenoid],
      eyespot: [mats.eyespot],
      nucleus: [mats.nucleus],
      contractileVacuoles: [mats.vacuole],
      flagella: [mats.flagella],
    }),
    [mats],
  )
  useEffect(() => () => disposeAll(mats, Object.values(parts)), [mats, parts])

  // Each flagellum is a chain of short segments; every segment is a child of the
  // one before, so bending each joint a little curls the whole flagellum.
  const chains = useRef([[], []])
  const cell = useRef()
  // Find the segment groups once they exist (they're named "flagellum-side-k").
  useLayoutEffect(() => {
    chains.current = [0, 1].map((side) => Array.from({ length: segments }, (_, k) => cell.current.getObjectByName(`flagellum-${side}-${k}`)))
  }, [segments])
  const vacuoles = useRef([])
  const rimRef = useRef()

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime
    // Breaststroke, slowed down for viewing (the real beat is about 50 times a second).
    const cycle = (t * 0.9) % 1
    const power = cycle < 0.45
    const s = power ? cycle / 0.45 : 1 - (cycle - 0.45) / 0.55
    const base = 0.25 + 2.0 * (power ? s * s * (3 - 2 * s) : s)
    const bend = power ? 0.03 : 0.2 * Math.sin(Math.PI * s)
    chains.current.forEach((chain, side) => {
      const sign = side === 0 ? 1 : -1
      chain.forEach((g, k) => {
        if (g) g.rotation.z = sign * (k === 0 ? base : bend)
      })
    })
    if (still) cell.current.rotation.y *= 0.9
    else cell.current.rotation.y += dt * 0.25
    vacuoles.current.forEach((v, i) => v && v.scale.setScalar(0.25 + 0.25 * (0.5 + 0.5 * Math.sin(t * 1.4 + i * Math.PI))))
    const u = rimRef.current.material.uniforms.uIntensity
    u.value += (glow * (1 + highlight) - u.value) * 0.1
    pulseParts(partMaterials, focus, t)
  })

  const flagellum = (side) => {
    // Nested groups: segment k lives inside segment k-1. Distant copies use
    // fewer, longer segments without joint spheres.
    let node = null
    for (let k = segments - 1; k >= 0; k--) {
      node = (
        <group key={k} name={`flagellum-${side}-${k}`} position-y={k === 0 ? 0 : segLen}>
          <mesh geometry={parts.segment} scale-y={segLen / SEG_LEN} material={mats.flagella} />
          {high && <mesh geometry={parts.joint} material={mats.flagella} />}
          {node}
        </group>
      )
    }
    return node
  }

  return (
    <group {...props}>
      <group ref={cell}>
        <mesh geometry={parts.cup} material={mats.chloroplast} />
        {high && (
          <>
            <mesh geometry={parts.sphere} scale={1.0} position-y={-3.2} material={mats.pyrenoid} />
            <mesh geometry={parts.sphere} scale={[0.15, 0.55, 0.75]} position={[3.6, 0.4, 0]} material={mats.eyespot} />
            <mesh geometry={parts.sphere} scale={1.3} position-y={2.0} material={mats.nucleus} />
            {[-1, 1].map((sx, i) => (
              <mesh key={sx} ref={(m) => (vacuoles.current[i] = m)} geometry={parts.sphere} position={[sx * 0.9, 4.0, 0.7]} material={mats.vacuole} />
            ))}
          </>
        )}
        {[0, 1].map((side) => (
          <group key={side} position={[side === 0 ? 0.45 : -0.45, BODY[1] * 0.98, 0]}>
            {flagellum(side)}
          </group>
        ))}
        <mesh geometry={parts.sphere} scale={BODY.map((r) => r * 1.07)} material={mats.wall} renderOrder={2} />
        <mesh ref={rimRef} geometry={parts.sphere} scale={BODY.map((r) => r * 1.09)} material={mats.rim} renderOrder={3} />
      </group>
    </group>
  )
}
