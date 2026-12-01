import { useEffect, useMemo } from 'react'
import { LatheGeometry, MeshStandardMaterial, Vector2 } from 'three'

// The player's scientist: about 1.75 m tall, built from simple shapes.
// Faces +Z. Legs and arms hang from pivot groups at the hips and shoulders,
// so the walk animation only has to rotate those groups.
//
// `rig` is filled with references to the moving parts for Player.jsx to animate.

const materials = () => ({
  coat: new MeshStandardMaterial({ color: '#eef2f3', roughness: 0.75 }),
  trousers: new MeshStandardMaterial({ color: '#263540', roughness: 0.8 }),
  shoes: new MeshStandardMaterial({ color: '#15191b', roughness: 0.6 }),
  skin: new MeshStandardMaterial({ color: '#c08c6c', roughness: 0.7 }),
  hair: new MeshStandardMaterial({ color: '#2b1d16', roughness: 0.9 }),
  // Disposable nitrile lab gloves are often blue or purple.
  gloves: new MeshStandardMaterial({ color: '#6b8de6', roughness: 0.5 }),
  teal: new MeshStandardMaterial({ color: '#5fe0cc', emissive: '#5fe0cc', emissiveIntensity: 0.6, roughness: 0.4 }),
  lens: new MeshStandardMaterial({ color: '#bff6ec', transparent: true, opacity: 0.45, roughness: 0.05, metalness: 0.2 }),
})

// Lab coat outline, spun around the vertical axis: flared hem, narrower waist, shoulders.
const coatOutline = [
  [0.0, 0.55],
  [0.25, 0.55],
  [0.23, 0.8],
  [0.205, 1.02],
  [0.215, 1.22],
  [0.21, 1.38],
  [0.15, 1.47],
  [0.07, 1.5],
  [0.0, 1.5],
].map(([x, y]) => new Vector2(x, y))

export default function Scientist({ rig }) {
  const mat = useMemo(() => materials(), [])
  const coat = useMemo(() => new LatheGeometry(coatOutline, 20), [])
  useEffect(
    () => () => {
      coat.dispose()
      Object.values(mat).forEach((m) => m.dispose())
    },
    [coat, mat],
  )

  const set = (key) => (obj) => {
    if (rig) rig.current[key] = obj
  }

  return (
    <group>
      {/* Legs: pivot at the hip */}
      {[-1, 1].map((side) => (
        <group key={side} ref={set(side < 0 ? 'legL' : 'legR')} position={[side * 0.095, 0.82, 0]}>
          <mesh position-y={-0.38} material={mat.trousers}>
            <capsuleGeometry args={[0.068, 0.6, 4, 10]} />
          </mesh>
          <mesh position={[0, -0.79, 0.04]} material={mat.shoes}>
            <boxGeometry args={[0.11, 0.07, 0.24]} />
          </mesh>
        </group>
      ))}

      {/* Upper body (bobs while walking) */}
      <group ref={set('torso')}>
        <mesh geometry={coat} material={mat.coat} />
        {/* ID badge and pen in the breast pocket */}
        <mesh position={[0.09, 1.24, 0.2]} rotation-x={-0.08} material={mat.teal}>
          <boxGeometry args={[0.07, 0.09, 0.008]} />
        </mesh>
        <mesh position={[-0.1, 1.27, 0.2]} rotation-x={-0.08} material={mat.trousers}>
          <boxGeometry args={[0.012, 0.07, 0.012]} />
        </mesh>
        {/* Coat buttons */}
        {[0.75, 0.92, 1.09].map((y) => (
          <mesh key={y} position={[0, y, 0.213]} material={mat.trousers}>
            <sphereGeometry args={[0.012, 8, 6]} />
          </mesh>
        ))}

        {/* Arms: pivot at the shoulder */}
        {[-1, 1].map((side) => (
          <group key={side} ref={set(side < 0 ? 'armL' : 'armR')} position={[side * 0.235, 1.4, 0]} rotation-z={side * 0.08}>
            <mesh position-y={-0.27} material={mat.coat}>
              <capsuleGeometry args={[0.058, 0.44, 4, 10]} />
            </mesh>
            <mesh position-y={-0.57} material={mat.gloves}>
              <sphereGeometry args={[0.055, 12, 10]} />
            </mesh>
          </group>
        ))}

        {/* Neck and head */}
        <mesh position-y={1.53} material={mat.skin}>
          <cylinderGeometry args={[0.05, 0.055, 0.08, 12]} />
        </mesh>
        <group ref={set('head')} position-y={1.66}>
          <mesh material={mat.skin}>
            <sphereGeometry args={[0.115, 20, 16]} />
          </mesh>
          {/* Hair: a cap over the top and back of the head */}
          <mesh position={[0, 0.025, -0.012]} rotation-x={-0.35} material={mat.hair}>
            <sphereGeometry args={[0.122, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          </mesh>
          {/* Safety goggles: teal band and a clear visor */}
          <mesh position-y={0.015} rotation-x={Math.PI / 2} material={mat.teal}>
            <torusGeometry args={[0.117, 0.008, 6, 28]} />
          </mesh>
          <mesh position={[0, 0.015, 0.095]} material={mat.lens}>
            <boxGeometry args={[0.15, 0.05, 0.03]} />
          </mesh>
        </group>
      </group>
    </group>
  )
}
