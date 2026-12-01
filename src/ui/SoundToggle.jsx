import { useEffect, useState } from 'react'
import { isMuted, onMuteChange, setMuted, unlock } from '../audio/sound.js'

export default function SoundToggle() {
  const [muted, setMutedState] = useState(isMuted)
  useEffect(() => onMuteChange(setMutedState), [])

  return (
    <button
      type="button"
      className="icon-pill sound-toggle glass"
      aria-pressed={!muted}
      aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
      title="Sounds are designed atmosphere. Microorganisms make no sound we could hear."
      onClick={() => {
        unlock()
        setMuted(!muted)
      }}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" />
        {muted ? <path d="M16 9.5l5 5M21 9.5l-5 5" /> : <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />}
      </svg>
    </button>
  )
}
