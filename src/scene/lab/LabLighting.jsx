// Cool overhead lab lighting. No real-time shadows (too costly on phones):
// a sky/ground "hemisphere" light gives soft fill, one directional light gives shape,
// and the shared environment map (Scene.jsx) provides reflections.
export default function LabLighting() {
  return (
    <>
      <hemisphereLight args={['#e3f1ff', '#1c2428', 1.15]} />
      <directionalLight position={[3, 8, 4]} intensity={1.3} color="#fff4e6" />
      <directionalLight position={[-5, 4, -3]} intensity={0.35} color="#7fe3d4" />
    </>
  )
}
