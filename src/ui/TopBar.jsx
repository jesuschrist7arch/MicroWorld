import { useStore } from '../state/store.js'
import SoundToggle from './SoundToggle.jsx'

export default function TopBar() {
  const world = useStore((s) => s.world)
  const goBack = useStore((s) => s.goBack)
  const specimenReturn = useStore((s) => s.specimenReturn)
  const inQuiz = useStore((s) => Boolean(s.quiz))
  const openPanel = useStore((s) => s.openPanel)
  const subtitle = {
    lab: 'Virtual microbiology lab',
    specimen: 'Magnified 3D model',
    microscope: inQuiz ? 'Identification quiz' : 'Compound light microscope',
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
      {world === 'lab' && (
        <button type="button" className="icon-pill journal-button glass" onClick={() => openPanel('journal')} aria-label="Open Lab Journal" title="Lab Journal">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 4.5h10.5A2.5 2.5 0 0 1 18 7v12.5H7.5A2.5 2.5 0 0 1 5 17z" />
            <path d="M5 17a2.5 2.5 0 0 1 2.5-2.5H18M9 8.5h5" />
          </svg>
        </button>
      )}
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
