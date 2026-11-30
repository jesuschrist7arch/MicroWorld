import { Environment, Lightformer } from '@react-three/drei'

// Soft, cool laboratory lighting.
// The <Environment> renders a few glowing panels into a reflection map once,
// so glossy surfaces pick up believable highlights without loading an image file.
export default function SpecimenLighting() {
  return (
    <>
      <ambientLight intensity={0.35} color="#9fd8ff" />
      {/* Key light: warm, from above and in front. */}
      <directionalLight position={[4, 6, 5]} intensity={2} color="#fff1dc" />
      {/* Rim light: teal, from behind, outlines the organisms against the dark. */}
      <directionalLight position={[-6, 2, -5]} intensity={1.6} color="#3fd6c4" />

      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.5} position={[0, 6, 2]} rotation-x={Math.PI / 2} scale={[10, 4, 1]} color="#dff6ff" />
        <Lightformer form="rect" intensity={1.2} position={[-6, 1, -2]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} color="#38c7b8" />
        <Lightformer form="ring" intensity={1} position={[5, 0, 4]} scale={3} color="#ffd59a" />
      </Environment>
    </>
  )
}
