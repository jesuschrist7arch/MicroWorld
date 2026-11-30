import { labMaterials } from '../materials.js'

// A compound light microscope, about 40 cm tall. Built facing +Z (the user's side).
// Parts, bottom to top: base with built-in light, arm (pillar), stage with clips,
// condenser below the stage, revolving nosepiece with four objective lenses,
// and a binocular head with two eyepieces.
//
// Objective lenses carry a standard colour band for magnification:
// red = 4×, yellow = 10×, light blue = 40×, white = 100×.
const OBJECTIVES = [
  { color: '#d8423a', length: 0.032 },
  { color: '#e9c43b', length: 0.04 },
  { color: '#6fc0e8', length: 0.048 },
  { color: '#f4f4f4', length: 0.052 },
]

export default function Microscope(props) {
  const m = labMaterials()
  const body = m.whitePlastic
  const dark = m.blackPlastic

  return (
    <group {...props}>
      {/* Base and illuminator */}
      <mesh position={[0, 0.025, -0.02]} material={body}>
        <boxGeometry args={[0.2, 0.05, 0.26]} />
      </mesh>
      <mesh position={[0, 0.052, 0.03]} material={m.tealGlow}>
        <cylinderGeometry args={[0.018, 0.018, 0.004, 20]} />
      </mesh>

      {/* Arm rising from the back of the base */}
      <mesh position={[0, 0.17, -0.11]} rotation-x={-0.12} material={body}>
        <boxGeometry args={[0.06, 0.26, 0.06]} />
      </mesh>

      {/* Focus knobs (coarse, with fine knob outside) */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.042, 0.13, -0.1]} rotation-z={Math.PI / 2}>
          <mesh material={dark}>
            <cylinderGeometry args={[0.03, 0.03, 0.016, 20]} />
          </mesh>
          <mesh position-y={side * 0.016} material={dark}>
            <cylinderGeometry args={[0.016, 0.016, 0.014, 16]} />
          </mesh>
        </group>
      ))}

      {/* Condenser under the stage */}
      <mesh position={[0, 0.1, 0.03]} material={m.darkSteel}>
        <cylinderGeometry args={[0.022, 0.018, 0.04, 18]} />
      </mesh>

      {/* Stage with slide and clips */}
      <mesh position={[0, 0.13, 0.02]} material={dark}>
        <boxGeometry args={[0.15, 0.012, 0.13]} />
      </mesh>
      <mesh position={[0, 0.138, 0.03]} material={m.glass}>
        <boxGeometry args={[0.075, 0.003, 0.026]} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.045, 0.139, 0.0]} material={m.steel}>
          <boxGeometry args={[0.008, 0.004, 0.05]} />
        </mesh>
      ))}

      {/* Upper arm and revolving nosepiece */}
      <mesh position={[0, 0.3, -0.07]} material={body}>
        <boxGeometry args={[0.06, 0.06, 0.12]} />
      </mesh>
      <group position={[0, 0.25, 0.02]} rotation-x={0.25}>
        <mesh material={m.steel}>
          <cylinderGeometry args={[0.034, 0.03, 0.02, 24]} />
        </mesh>
        {OBJECTIVES.map((o, i) => {
          const a = (i / OBJECTIVES.length) * Math.PI * 2
          return (
            <group key={i} position={[Math.cos(a) * 0.018, -0.01, Math.sin(a) * 0.018]} rotation={[Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3]}>
              <mesh position-y={-o.length / 2} material={m.steel}>
                <cylinderGeometry args={[0.008, 0.007, o.length, 14]} />
              </mesh>
              <mesh position-y={-o.length * 0.3}>
                <cylinderGeometry args={[0.0085, 0.0085, 0.004, 14]} />
                <meshStandardMaterial color={o.color} />
              </mesh>
            </group>
          )
        })}
      </group>

      {/* Binocular head and eyepieces, tilted towards the user */}
      <mesh position={[0, 0.34, 0.0]} material={body}>
        <boxGeometry args={[0.08, 0.05, 0.08]} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.026, 0.37, 0.03]} rotation-x={0.7}>
          <mesh position-y={0.035} material={dark}>
            <cylinderGeometry args={[0.011, 0.011, 0.07, 14]} />
          </mesh>
          <mesh position-y={0.075} material={dark}>
            <cylinderGeometry args={[0.014, 0.012, 0.016, 14]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
