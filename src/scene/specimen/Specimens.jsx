import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import { useStore } from '../../state/store.js'
import EColi from '../../organisms/EColi.jsx'
import { ECOLI_SIZE } from '../../organisms/dimensions.js'
import { createRng } from '../../organisms/geometry.js'

export default function Specimens() {
  return (
    <>
      <InteractiveEColi />
      <BackgroundCells />
    </>
  )
}

// The specimen you can select. It drifts gently, turns slowly while idle,
// and holds still once selected so you can inspect it.
function InteractiveEColi() {
  const selected = useStore((s) => s.selectedId === 'ecoli')
  const hovered = useStore((s) => s.hoveredId === 'ecoli')
  const select = useStore((s) => s.select)
  const hover = useStore((s) => s.hover)
  const turntable = useRef()

  useFrame((_, dt) => {
    if (!selected) turntable.current.rotation.y += dt * 0.12
  })

  const { radius, cylinderLength } = ECOLI_SIZE

  return (
    <Float speed={1.1} rotationIntensity={0.2} floatIntensity={0.3} floatingRange={[-0.06, 0.06]}>
      <group ref={turntable} rotation-y={-0.5}>
        {/* Lay the cell on its side (models are built along Y). */}
        <group rotation={[0.12, 0, -Math.PI / 2]}>
          <EColi detail="high" highlight={selected ? 1.1 : hovered ? 0.6 : 0} />

          {/* Invisible, slightly larger touch target, so the thin cell is easy to tap. */}
          <mesh
            onClick={(e) => {
              if (e.delta > 10) return // it was a drag to rotate, not a tap
              e.stopPropagation()
              select('ecoli')
            }}
            onPointerOver={(e) => {
              e.stopPropagation()
              hover('ecoli')
              document.body.style.cursor = 'pointer'
            }}
            onPointerOut={() => {
              hover(null)
              document.body.style.cursor = ''
            }}
          >
            <capsuleGeometry args={[radius + 0.25, cylinderLength + 0.2, 4, 12]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
          </mesh>
        </group>
      </group>
    </Float>
  )
}

// Distant, low-detail cells that drift through the fog for depth.
// They are decoration only: not selectable, and drawn with fewer parts.
function BackgroundCells() {
  const low = useStore((s) => s.quality === 'low')
  const cells = useMemo(() => {
    const rng = createRng(42)
    return Array.from({ length: 8 }, (_, i) => {
      const angle = (i / 8) * Math.PI * 2 + rng() * 0.5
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
  }, [])

  return cells.slice(0, low ? 4 : 8).map((cell) => <DriftingCell key={cell.seed} {...cell} />)
}

function DriftingCell({ seed, position, rotation, drift, phase, glow }) {
  const ref = useRef()
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * drift + phase
    ref.current.position.set(position[0] + Math.sin(t) * 0.8, position[1] + Math.sin(t * 0.7) * 0.4, position[2] + Math.cos(t) * 0.6)
    ref.current.rotation.x = rotation[0] + t * 0.3
    ref.current.rotation.z = rotation[2] + t * 0.2
  })
  return (
    <group ref={ref} rotation={rotation}>
      <EColi detail="low" seed={seed} glow={glow} />
    </group>
  )
}
