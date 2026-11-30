import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import World from './World.jsx'

export default function App() {
  return (
    <Canvas camera={{ position: [6, 5, 8], fov: 45 }} shadows>
      <color attach="background" args={['#0e1116']} />
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 8, 5]} intensity={1.5} castShadow />
      <World />
      <OrbitControls enableDamping />
    </Canvas>
  )
}
