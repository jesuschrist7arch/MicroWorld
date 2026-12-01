import { useEffect } from 'react'
import { useStore } from '../state/store.js'
import { setScene, unlock } from '../audio/sound.js'

// Chooses the background sound for whatever is on screen, and starts audio on
// the first tap or key press (browsers block sound until then).
export default function SoundDirector() {
  const world = useStore((s) => s.world)
  const specimenId = useStore((s) => s.specimenId)

  useEffect(() => {
    const start = () => unlock()
    window.addEventListener('pointerdown', start)
    window.addEventListener('keydown', start)
    return () => {
      window.removeEventListener('pointerdown', start)
      window.removeEventListener('keydown', start)
    }
  }, [])

  useEffect(() => {
    setScene(world === 'specimen' ? specimenId : world === 'growth' ? 'fission' : world)
  }, [world, specimenId])

  return null
}
