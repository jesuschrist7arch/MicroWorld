import { useEffect } from 'react'
import { useStore } from '../state/store.js'
import { ORGANISMS } from '../data/organisms.js'
import OrganismProfile from './OrganismProfile.jsx'

// Appears when an organism is selected in the specimen view: a bottom sheet on
// phones, a side panel on larger screens.
export default function SelectionCard({ children }) {
  const selectedId = useStore((s) => s.selectedId)
  const select = useStore((s) => s.select)
  const enterMicroscope = useStore((s) => s.enterMicroscope)
  const organism = selectedId && ORGANISMS[selectedId]

  // Escape closes the card.
  useEffect(() => {
    if (!organism) return
    const onKey = (e) => e.key === 'Escape' && select(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [organism, select])

  if (!organism) return null

  return (
    <aside className="card glass" aria-label={`${organism.scientificName} details`}>
      <button type="button" className="icon-button card-close" onClick={() => select(null)} aria-label="Close">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
      {children}
      <OrganismProfile
        key={organism.id}
        organism={organism}
        actions={
          <button type="button" className="button button-small" onClick={() => enterMicroscope(organism.slideId)}>
            View under microscope
          </button>
        }
      />
    </aside>
  )
}
