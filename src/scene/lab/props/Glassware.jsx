import { useEffect, useMemo } from 'react'
import { LatheGeometry, Vector2 } from 'three'
import { labMaterials } from '../materials.js'

// Lab glassware built by spinning a 2D outline around an axis (a "lathe").

const flaskOutline = (s) =>
  [
    [0, 0],
    [0.065, 0],
    [0.07, 0.008],
    [0.068, 0.03],
    [0.022, 0.12],
    [0.02, 0.17],
    [0.024, 0.175],
  ].map(([x, y]) => new Vector2(x * s, y * s))

/** Erlenmeyer (conical) flask with coloured liquid. */
export function Flask({ scale = 1, liquid = '#5fe0cc', fill = 0.35, ...props }) {
  const m = labMaterials()
  const glass = useMemo(() => new LatheGeometry(flaskOutline(scale), 24), [scale])
  const liquidGeo = useMemo(() => {
    const h = 0.12 * fill * scale
    const pts = [new Vector2(0, 0.002), new Vector2(0.064 * scale, 0.002), new Vector2(0.066 * scale - (h / (0.12 * scale)) * 0.043 * scale, h)]
    pts.push(new Vector2(0, h))
    return new LatheGeometry(pts, 24)
  }, [scale, fill])
  useEffect(
    () => () => {
      glass.dispose()
      liquidGeo.dispose()
    },
    [glass, liquidGeo],
  )
  return (
    <group {...props}>
      <mesh geometry={liquidGeo}>
        <meshStandardMaterial color={liquid} emissive={liquid} emissiveIntensity={0.25} transparent opacity={0.75} roughness={0.2} />
      </mesh>
      <mesh geometry={glass} material={m.glass} />
    </group>
  )
}

/** Beaker: straight-sided glass with a little liquid. */
export function Beaker({ radius = 0.045, height = 0.11, liquid = '#f2c37a', fill = 0.4, ...props }) {
  const m = labMaterials()
  return (
    <group {...props}>
      <mesh position-y={(height * fill) / 2}>
        <cylinderGeometry args={[radius * 0.94, radius * 0.94, height * fill, 20]} />
        <meshStandardMaterial color={liquid} emissive={liquid} emissiveIntensity={0.2} transparent opacity={0.7} />
      </mesh>
      <mesh position-y={height / 2} material={m.glass}>
        <cylinderGeometry args={[radius, radius, height, 20, 1, true]} />
      </mesh>
    </group>
  )
}

/** Reagent bottle: amber glass, blue screw cap. */
export function Bottle({ scale = 1, ...props }) {
  const m = labMaterials()
  return (
    <group scale={scale} {...props}>
      <mesh position-y={0.07} material={m.amberGlass}>
        <cylinderGeometry args={[0.04, 0.04, 0.14, 18]} />
      </mesh>
      <mesh position-y={0.155} material={m.amberGlass}>
        <cylinderGeometry args={[0.018, 0.04, 0.03, 18]} />
      </mesh>
      <mesh position-y={0.18} material={m.blueCap}>
        <cylinderGeometry args={[0.022, 0.022, 0.025, 14]} />
      </mesh>
    </group>
  )
}

/** A stack of Petri dishes with agar. */
export function PetriStack({ count = 3, agar = '#e8d6a0', ...props }) {
  const m = labMaterials()
  return (
    <group {...props}>
      {Array.from({ length: count }, (_, i) => (
        <group key={i} position-y={i * 0.016}>
          <mesh position-y={0.005}>
            <cylinderGeometry args={[0.042, 0.042, 0.008, 24]} />
            <meshStandardMaterial color={agar} roughness={0.6} transparent opacity={0.85} />
          </mesh>
          <mesh position-y={0.007} material={m.glass}>
            <cylinderGeometry args={[0.045, 0.045, 0.014, 24]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** Rack of test tubes. */
export function TubeRack({ liquids = ['#5fe0cc', '#f2c37a', '#ea9fc4', '#8fdc7a', '#5fe0cc'], ...props }) {
  const m = labMaterials()
  return (
    <group {...props}>
      <mesh position-y={0.05} material={m.whitePlastic}>
        <boxGeometry args={[0.26, 0.012, 0.07]} />
      </mesh>
      <mesh position-y={0.01} material={m.whitePlastic}>
        <boxGeometry args={[0.26, 0.012, 0.07]} />
      </mesh>
      {liquids.map((c, i) => {
        const x = -0.1 + i * 0.05
        return (
          <group key={i} position={[x, 0.012, 0]}>
            <mesh position-y={0.025}>
              <cylinderGeometry args={[0.009, 0.009, 0.05, 10]} />
              <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.3} />
            </mesh>
            <mesh position-y={0.055} material={m.glass}>
              <cylinderGeometry args={[0.011, 0.011, 0.11, 10, 1, true]} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}
