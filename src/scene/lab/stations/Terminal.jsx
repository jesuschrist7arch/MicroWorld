import { labMaterials } from '../materials.js'
import { screenTexture } from '../textures.js'
import BlobShadow from '../props/BlobShadow.jsx'
import StationLabel from './StationLabel.jsx'

// A standing information terminal with an angled touchscreen. Front faces +Z.
export default function Terminal({ id, title, line, ...props }) {
  const m = labMaterials()
  return (
    <group {...props}>
      <mesh position-y={0.04} material={m.darkSteel}>
        <boxGeometry args={[0.6, 0.08, 0.5]} />
      </mesh>
      <mesh position={[0, 0.55, -0.05]} material={m.whitePlastic}>
        <boxGeometry args={[0.22, 1.0, 0.18]} />
      </mesh>
      <group position={[0, 1.12, 0.02]} rotation-x={-0.5}>
        <mesh material={m.blackPlastic}>
          <boxGeometry args={[0.72, 0.48, 0.05]} />
        </mesh>
        <mesh position-z={0.027}>
          <planeGeometry args={[0.66, 0.41]} />
          <meshBasicMaterial map={screenTexture(title, line)} toneMapped={false} />
        </mesh>
      </group>
      <BlobShadow width={0.9} depth={0.8} />
      <StationLabel id={id} position={[0, 1.62, -0.05]} width={0.8} />
    </group>
  )
}
