import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

export default function World() {
  const cube = useRef()

  useFrame((_, delta) => {
    cube.current.rotation.y += delta * 0.5
  })

  return (
    <group>
      <mesh ref={cube} position={[0, 1, 0]} castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#5eead4" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[5, 64]} />
        <meshStandardMaterial color="#2d3748" />
      </mesh>
    </group>
  )
}
