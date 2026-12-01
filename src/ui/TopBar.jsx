import { useStore } from '../state/store.js'
import SoundToggle from './SoundToggle.jsx'

export default function TopBar() {
  const world = useStore((s) => s.world)
  const goBack = useStore((s) => s.goBack)
  const specimenReturn = useStore((s) => s.specimenReturn)
  const subtitle = {
    lab: 'Virtual microbiology lab',
    specimen: 'Magnified 3D model',
    microscope: 'Compound light microscope',
    growth: 'Incubator · growth chamber',
  }[world]

  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true" />
        <div>
          <h1 className="brand-name">MicroWorld</h1>
          <p className="brand-sub">{subtitle}</p>
        </div>
      </div>
      <div className="topbar-actions">
      <SoundToggle />
      {world !== 'lab' && (
        <button type="button" className="back-button glass" onClick={goBack}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 18l-6-6 6-6" />
          </svg>
          {world === 'specimen' && specimenReturn === 'microscope' ? 'Back to microscope' : 'Back to lab'}
        </button>
      )}
      </div>
    </header>
  )
}
