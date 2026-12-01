import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import { useStore } from '../../state/store.js'
import { MODELS } from '../../organisms/registry.js'
import { createRng } from '../../organisms/geometry.js'
import { STRUCTURES, partOf } from '../../data/structures.js'
import StructureLabels from './StructureLabels.jsx'

// The organism on display, plus distant simplified copies for depth.
export default function Specimens() {
  const id = useStore((s) => s.specimenId)
  const entry = MODELS[id]
  return (
    <>
      <InteractiveSpecimen key={id} id={id} entry={entry} />
      <BackgroundCells key={`bg-${id}`} entry={entry} />
    </>
  )
}

// The specimen you can select. It drifts gently, turns slowly while idle,
// and holds still once selected so you can inspect it.
function InteractiveSpecimen({ id, entry }) {
  const selected = useStore((s) => s.selectedId === id)
  const hovered = useStore((s) => s.hoveredId === id)
  const structureMode = useStore((s) => s.structureMode)
  const focus = useStore((s) => partOf(STRUCTURES[id].find((st) => st.id === s.structureId)))
  const select = useStore((s) => s.select)
  const hover = useStore((s) => s.hover)
  const turntable = useRef()
  const { Component } = entry

  useFrame((_, dt) => {
    // Turn slowly while idle; hold still while you read the profile or labels.
    if (!selected && !structureMode) turntable.current.rotation.y += dt * 0.12
  })

  return (
    <Float speed={1.1} rotationIntensity={0.2} floatIntensity={0.3} floatingRange={[-0.06, 0.06]}>
      <group ref={turntable} rotation-y={-0.5}>
        <group position={entry.position ?? [0, 0, 0]} rotation={entry.rotation} scale={entry.scale}>
          <Component detail="high" highlight={selected ? 1.1 : hovered ? 0.6 : 0} focus={focus} still={structureMode} />
          {structureMode && <StructureLabels organismId={id} />}
        </group>

        {/* Invisible, slightly larger touch target, so small organisms are easy to tap. */}
        <mesh
          onClick={(e) => {
            if (e.delta > 10) return // it was a drag to rotate, not a tap
            e.stopPropagation()
            select(id)
          }}
          onPointerOver={(e) => {
            e.stopPropagation()
            hover(id)
            document.body.style.cursor = 'pointer'
          }}
          onPointerOut={() => {
            hover(null)
            document.body.style.cursor = ''
          }}
        >
          <sphereGeometry args={[entry.hitRadius, 16, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
        </mesh>
      </group>
    </Float>
  )
}

// Distant, low-detail copies that drift through the fog for depth.
// They are decoration only: not selectable, and drawn with fewer parts.
function BackgroundCells({ entry }) {
  const low = useStore((s) => s.quality === 'low')
  const cells = useMemo(() => {
    const rng = createRng(42)
    return Array.from({ length: entry.background }, (_, i) => {
      const angle = (i / entry.background) * Math.PI * 2 + rng() * 0.5
      const distance = 9 + rng() * 12
      return {
        seed: 100 + i,
        position: [Math.cos(angle) * distance, -1.5 + rng() * 4.5, -6 - Math.abs(Math.sin(angle)) * distance],
        rotation: [rng() * Math.PI, rng() * Math.PI, rng() * Math.PI],
        drift: 0.15 + rng() * 0.2,
        phase: rng() * Math.PI * 2,
        glow: Math.max(0.35, 0.85 - distance / 40),
      }
    })
  }, [entry])

  return cells.slice(0, low ? Math.ceil(entry.background / 2) : undefined).map((cell) => <DriftingCell key={cell.seed} entry={entry} {...cell} />)
}

function DriftingCell({ entry, seed, position, rotation, drift, phase, glow }) {
  const ref = useRef()
  const { Component } = entry
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * drift + phase
    ref.current.position.set(position[0] + Math.sin(t) * 0.8, position[1] + Math.sin(t * 0.7) * 0.4, position[2] + Math.cos(t) * 0.6)
    ref.current.rotation.x = rotation[0] + t * 0.3
    ref.current.rotation.z = rotation[2] + t * 0.2
  })
  return (
    <group ref={ref} rotation={rotation}>
      <group scale={entry.scale}>
        <Component detail="low" seed={seed} glow={glow} />
      </group>
    </group>
  )
}
