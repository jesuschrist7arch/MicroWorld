// Soft, cool lighting for the microscopic worlds. Reflections come from the
// shared environment in Scene.jsx.
export default function SpecimenLighting() {
  return (
    <>
      <ambientLight intensity={0.35} color="#9fd8ff" />
      {/* Key light: warm, from above and in front. */}
      <directionalLight position={[4, 6, 5]} intensity={2} color="#fff1dc" />
      {/* Rim light: teal, from behind, outlines the organisms against the dark. */}
      <directionalLight position={[-6, 2, -5]} intensity={1.6} color="#3fd6c4" />
    </>
  )
}
