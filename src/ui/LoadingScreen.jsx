import { useEffect, useState } from 'react'

// Covers the screen until the 3D scene has drawn its first frames, then fades out.
export default function LoadingScreen({ done }) {
  const [removed, setRemoved] = useState(false)
  const [slow, setSlow] = useState(false)

  useEffect(() => {
    if (done) {
      const id = setTimeout(() => setRemoved(true), 900)
      return () => clearTimeout(id)
    }
    const id = setTimeout(() => setSlow(true), 8000)
    return () => clearTimeout(id)
  }, [done])

  if (removed) return null

  return (
    <div className="loading" data-done={done} role="status" aria-live="polite">
      <div className="loading-lens" aria-hidden="true">
        <span />
      </div>
      <p className="loading-title">MicroWorld</p>
      <p className="loading-text">{slow ? 'Still preparing the specimen… this device may be slow.' : 'Preparing the specimen…'}</p>
    </div>
  )
}
