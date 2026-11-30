import { useStore } from '../state/store.js'

export default function TopBar() {
  const world = useStore((s) => s.world)
  const goToStation = useStore((s) => s.goToStation)

  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true" />
        <div>
          <h1 className="brand-name">MicroWorld</h1>
          <p className="brand-sub">{world === 'lab' ? 'Virtual microbiology lab' : 'Specimen view · magnified model'}</p>
        </div>
      </div>
      {world === 'specimen' && (
        <button type="button" className="back-button glass" onClick={() => goToStation('specimen')}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 18l-6-6 6-6" />
          </svg>
          Back to lab
        </button>
      )}
    </header>
  )
}
