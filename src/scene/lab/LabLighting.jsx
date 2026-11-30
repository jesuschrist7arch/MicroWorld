import { Environment, Lightformer } from '@react-three/drei'

// Cool overhead lab lighting. No real-time shadows (too costly on phones):
// a sky/ground "hemisphere" light gives soft fill, one directional light gives shape,
// and an environment map of glowing ceiling panels provides reflections.
export default function LabLighting() {
  return (
    <>
      <hemisphereLight args={['#e3f1ff', '#1c2428', 1.15]} />
      <directionalLight position={[3, 8, 4]} intensity={1.3} color="#fff4e6" />
      <directionalLight position={[-5, 4, -3]} intensity={0.35} color="#7fe3d4" />

      <Environment resolution={128} frames={1}>
        {[-4, 0, 4].map((x) => (
          <Lightformer key={x} form="rect" intensity={2.2} position={[x, 3, 0]} rotation-x={Math.PI / 2} scale={[2.5, 6, 1]} color="#eef9ff" />
        ))}
        <Lightformer form="rect" intensity={0.6} position={[0, 1.5, -6]} scale={[10, 2, 1]} color="#5fe0cc" />
        <Lightformer form="rect" intensity={0.4} position={[0, 0, 0]} rotation-x={-Math.PI / 2} scale={[14, 10, 1]} color="#2a3438" />
      </Environment>
    </>
  )
}
