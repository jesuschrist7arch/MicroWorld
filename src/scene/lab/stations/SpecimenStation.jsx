import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending } from 'three'
import EColi from '../../../organisms/EColi.jsx'
import { labMaterials } from '../materials.js'
import { floorRingTexture } from '../textures.js'
import BlobShadow from '../props/BlobShadow.jsx'
import StationLabel from './StationLabel.jsx'

// The centrepiece: a display pedestal projecting a magnified model of E. coli
// inside a glass column. Using it opens the microscopic specimen view.
export default function SpecimenStation(props) {
  const m = labMaterials()
  const spinner = useRef()

  useFrame((_, dt) => {
    spinner.current.rotation.y += dt * 0.35
  })

  return (
    <group {...props}>
      {/* Branded floor ring around the station */}
      <mesh position-y={0.005} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[2.3, 2.3]} />
        <meshBasicMaterial map={floorRingTexture()} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <BlobShadow width={1.4} depth={1.4} />

      {/* Pedestal */}
      <mesh position-y={0.42} material={m.whitePlastic}>
        <cylinderGeometry args={[0.36, 0.44, 0.84, 40]} />
      </mesh>
      <mesh position-y={0.86} material={m.benchTop}>
        <cylinderGeometry args={[0.42, 0.42, 0.05, 40]} />
      </mesh>
      <mesh position-y={0.89} rotation-x={-Math.PI / 2} material={m.tealGlow}>
        <ringGeometry args={[0.3, 0.33, 48]} />
      </mesh>

      {/* Projector light rising through the column */}
      <mesh position-y={1.46}>
        <cylinderGeometry args={[0.3, 0.16, 1.1, 32, 1, true]} />
        <meshBasicMaterial color="#5fe0cc" transparent opacity={0.07} blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>

      {/* Magnified model, standing upright with its flagella trailing down the column.
          ~2 µm shown at ~32 cm: about 150,000 times life size. */}
      <group position-y={1.8} ref={spinner}>
        <group rotation-z={0.12} scale={0.15}>
          <EColi detail="high" glow={1.3} />
        </group>
      </group>

      {/* Glass column with metal rims */}
      <mesh position-y={1.48} material={m.glass}>
        <cylinderGeometry args={[0.36, 0.36, 1.18, 40, 1, true]} />
      </mesh>
      <mesh position-y={2.08} material={m.darkSteel}>
        <cylinderGeometry args={[0.38, 0.38, 0.04, 40]} />
      </mesh>
      <mesh position-y={2.055} rotation-x={Math.PI / 2} material={m.tealGlow}>
        <ringGeometry args={[0.24, 0.27, 48]} />
      </mesh>
      {[0.88, 2.06].map((y) => (
        <mesh key={y} position-y={y} material={m.steel}>
          <torusGeometry args={[0.36, 0.012, 8, 48]} />
        </mesh>
      ))}

      <StationLabel id="specimen" position={[0, 0.55, 0.445]} width={0.62} />
    </group>
  )
}
