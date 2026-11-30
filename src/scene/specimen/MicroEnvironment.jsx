import { Grid, Sparkles } from '@react-three/drei'
import { useStore } from '../../state/store.js'

// The microscopic surroundings: a graticule (measuring grid) below the specimen
// and faint drifting particles suspended in the fluid.
export default function MicroEnvironment() {
  const low = useStore((s) => s.quality === 'low')

  return (
    <>
      {/* Small cells are 0.5 µm, larger sections 2.5 µm. Fades out with distance. */}
      <Grid
        position={[0, -3.5, 0]}
        args={[80, 80]}
        cellSize={0.5}
        cellThickness={0.6}
        cellColor="#123139"
        sectionSize={2.5}
        sectionThickness={1}
        sectionColor="#1f5a63"
        fadeDistance={34}
        fadeStrength={1.6}
        infiniteGrid
      />

      {/* Suspended particles. Animated on the GPU, so they cost very little. */}
      <Sparkles
        count={low ? 45 : 110}
        scale={[28, 12, 28]}
        size={2.2}
        speed={0.18}
        opacity={0.45}
        noise={1.2}
        color="#8fd3c8"
      />
      <Sparkles count={low ? 10 : 24} scale={[14, 8, 14]} size={5} speed={0.08} opacity={0.18} color="#cfe9ff" />
    </>
  )
}
