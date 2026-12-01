import { Environment, Lightformer } from '@react-three/drei'

// The reflection map every world uses: a few glowing panels rendered once into
// a cube map, so glossy surfaces pick up highlights without loading an image.
// It lives at the root of the scene and is never re-created, so switching
// worlds doesn't leave old copies in GPU memory.
export default function SharedEnvironment() {
  return (
    <Environment resolution={128} frames={1}>
      {[-4, 0, 4].map((x) => (
        <Lightformer key={x} form="rect" intensity={2.2} position={[x, 3, 0]} rotation-x={Math.PI / 2} scale={[2.5, 6, 1]} color="#eef9ff" />
      ))}
      <Lightformer form="rect" intensity={1.2} position={[-6, 1, -2]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} color="#38c7b8" />
      <Lightformer form="ring" intensity={1} position={[5, 0, 4]} scale={3} color="#ffd59a" />
      <Lightformer form="rect" intensity={0.4} position={[0, -3, 0]} rotation-x={-Math.PI / 2} scale={[14, 10, 1]} color="#2a3438" />
    </Environment>
  )
}
