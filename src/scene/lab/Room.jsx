import { useLayoutEffect, useMemo, useRef } from 'react'
import { Object3D } from 'three'
import { ROOM } from './layout.js'
import { labMaterials } from './materials.js'
import { doorSignTexture, floorTexture, signTexture, sizesPosterTexture, tiled, wallTexture } from './textures.js'
import Bench from './props/Bench.jsx'
import Shelves from './props/Shelves.jsx'
import FumeHood from './props/FumeHood.jsx'
import { Beaker, Bottle, Flask, PetriStack, TubeRack } from './props/Glassware.jsx'

const { halfX: X, halfZ: Z, height: H } = ROOM

// The room shell and the furniture that isn't a station.
export default function Room() {
  const m = labMaterials()
  const floorMap = useMemo(() => tiled(floorTexture(), (2 * X) / 2.4, (2 * Z) / 2.4), [])
  const longWall = useMemo(() => tiled(wallTexture(), (2 * X) / 2.4, 1), [])
  const shortWall = useMemo(() => tiled(wallTexture(), (2 * Z) / 2.4, 1), [])

  // [position, rotationY, width, texture] for each wall's inner face
  const walls = [
    [[0, H / 2, -Z], 0, 2 * X, longWall],
    [[0, H / 2, Z], Math.PI, 2 * X, longWall],
    [[-X, H / 2, 0], Math.PI / 2, 2 * Z, shortWall],
    [[X, H / 2, 0], -Math.PI / 2, 2 * Z, shortWall],
  ]

  return (
    <group>
      {/* Floor */}
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[2 * X, 2 * Z]} />
        <meshStandardMaterial map={floorMap} roughness={0.42} metalness={0.08} />
      </mesh>

      {/* Ceiling */}
      <mesh position-y={H} rotation-x={Math.PI / 2}>
        <planeGeometry args={[2 * X, 2 * Z]} />
        <meshStandardMaterial color="#1c2428" roughness={0.9} />
      </mesh>
      <CeilingLights />

      {/* Walls, skirting and the teal MicroWorld stripe at 1.1 m */}
      {walls.map(([pos, rot, width, map], i) => (
        <group key={i} position={pos} rotation-y={rot}>
          <mesh>
            <planeGeometry args={[width, H]} />
            <meshStandardMaterial map={map} roughness={0.85} />
          </mesh>
          <mesh position={[0, -H / 2 + 0.06, 0.012]} material={m.blackPlastic}>
            <boxGeometry args={[width, 0.12, 0.02]} />
          </mesh>
          <mesh position={[0, -H / 2 + 1.1, 0.006]} material={m.tealGlow}>
            <boxGeometry args={[width, 0.025, 0.008]} />
          </mesh>
        </group>
      ))}

      <Sign />
      <Entrance />
      <GuidePath />

      {/* "How small?" poster above the microscope bench */}
      <mesh position={[X - 0.01, 1.9, -2.75]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[0.72, 1.01]} />
        <meshStandardMaterial map={sizesPosterTexture()} roughness={0.7} />
      </mesh>

      {/* Bench under the sign, with everyday glassware */}
      <Bench length={5.2} depth={0.75} position={[0, 0, -Z + 0.375]}>
        <Flask position={[-2.1, 0, 0.05]} scale={1.4} liquid="#5fe0cc" fill={0.4} />
        <Flask position={[-1.85, 0, -0.1]} liquid="#ea9fc4" />
        <Beaker position={[-1.55, 0, 0.1]} liquid="#f2c37a" />
        <TubeRack position={[-1.0, 0, 0]} />
        <PetriStack position={[-0.45, 0, 0.12]} count={5} />
        <PetriStack position={[-0.3, 0, -0.08]} count={3} agar="#d9c27f" />
        <Bottle position={[0.35, 0, -0.15]} />
        <Bottle position={[0.48, 0, -0.1]} scale={0.85} />
        <Beaker position={[0.9, 0, 0.1]} radius={0.06} height={0.14} liquid="#8fdc7a" fill={0.5} />
        <Flask position={[1.4, 0, 0.0]} scale={1.2} liquid="#f2c37a" fill={0.3} />
        <TubeRack position={[1.95, 0, 0.05]} liquids={['#ea9fc4', '#ea9fc4', '#5fe0cc', '#f2c37a']} />
      </Bench>

      <Shelves position={[-3.6, 0, Z - 0.23]} rotation-y={Math.PI} />
      <FumeHood position={[-X + 0.46, 0, 3.2]} rotation-y={Math.PI / 2} />
    </group>
  )
}

// Twelve flush ceiling panels drawn as one instanced mesh (a single GPU draw call).
function CeilingLights() {
  const ref = useRef()
  const positions = useMemo(() => {
    const list = []
    for (const x of [-4.8, -1.6, 1.6, 4.8]) for (const z of [-3, 0, 3]) list.push([x, z])
    return list
  }, [])
  useLayoutEffect(() => {
    const dummy = new Object3D()
    positions.forEach(([x, z], i) => {
      dummy.position.set(x, H - 0.005, z)
      dummy.rotation.set(Math.PI / 2, 0, 0)
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  }, [positions])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, positions.length]}>
      <planeGeometry args={[1.2, 0.6]} />
      <meshBasicMaterial color="#eef9ff" toneMapped={false} />
    </instancedMesh>
  )
}

// The illuminated MICRO WORLD sign on the north wall, facing the entrance.
function Sign() {
  return (
    <group position={[0, 2.25, -Z]}>
      <mesh position-z={0.03}>
        <boxGeometry args={[5.6, 1.15, 0.06]} />
        <meshStandardMaterial color="#081114" roughness={0.4} metalness={0.3} />
      </mesh>
      <mesh position-z={0.065}>
        <planeGeometry args={[5.4, 1.35]} />
        <meshBasicMaterial map={signTexture()} transparent toneMapped={false} />
      </mesh>
      <pointLight position={[0, -0.4, 1.0]} color="#5fe0cc" intensity={4} distance={5} decay={2} />
    </group>
  )
}

// Double doors in the south wall, with the lab's door plaque beside them.
function Entrance() {
  const m = labMaterials()
  return (
    <group position={[0, 0, Z]} rotation-y={Math.PI}>
      {/* Frame */}
      <mesh position={[0, 2.2, 0.03]} material={m.darkSteel}>
        <boxGeometry args={[1.9, 0.1, 0.08]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.92, 1.1, 0.03]} material={m.darkSteel}>
          <boxGeometry args={[0.08, 2.2, 0.08]} />
        </mesh>
      ))}
      {/* Leaves with vision panels and push bars */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.44, 1.07, 0.02]}>
          <mesh material={m.cabinetSide}>
            <boxGeometry args={[0.86, 2.1, 0.04]} />
          </mesh>
          <mesh position={[0, 0.45, 0.022]}>
            <planeGeometry args={[0.3, 0.6]} />
            <meshStandardMaterial color="#0d1a1e" roughness={0.1} metalness={0.4} />
          </mesh>
          <mesh position={[0, -0.05, 0.04]} material={m.steel}>
            <boxGeometry args={[0.7, 0.04, 0.04]} />
          </mesh>
        </group>
      ))}
      {/* Plaque */}
      <mesh position={[1.45, 1.55, 0.01]}>
        <planeGeometry args={[0.5, 0.25]} />
        <meshStandardMaterial map={doorSignTexture()} roughness={0.5} />
      </mesh>
    </group>
  )
}

// Dashed teal line on the floor leading new visitors from the door to the specimen station.
function GuidePath() {
  const ref = useRef()
  const dashes = useMemo(() => Array.from({ length: 9 }, (_, i) => Z - 0.6 - i * 0.55), [])
  useLayoutEffect(() => {
    const dummy = new Object3D()
    dashes.forEach((z, i) => {
      dummy.position.set(0, 0.005, z)
      dummy.rotation.set(-Math.PI / 2, 0, 0)
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  }, [dashes])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, dashes.length]}>
      <planeGeometry args={[0.07, 0.28]} />
      <meshBasicMaterial color="#5fe0cc" transparent opacity={0.45} depthWrite={false} toneMapped={false} />
    </instancedMesh>
  )
}
