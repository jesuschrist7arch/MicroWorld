import { useEffect } from 'react'
import { useStore } from '../state/store.js'
import { GROUPS, ORGANISMS } from '../data/organisms.js'

// Appears when an organism is selected: a bottom sheet on phones,
// a side panel on larger screens. Stage 3 expands this into the full profile.
export default function SelectionCard() {
  const selectedId = useStore((s) => s.selectedId)
  const select = useStore((s) => s.select)
  const organism = selectedId && ORGANISMS[selectedId]

  // Escape closes the card.
  useEffect(() => {
    if (!organism) return
    const onKey = (e) => e.key === 'Escape' && select(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [organism, select])

  if (!organism) return null
  const group = GROUPS[organism.group]

  return (
    <aside className="card glass" aria-label={`${organism.scientificName} details`}>
      <header className="card-header">
        <p className="chip" style={{ '--chip': group.color }}>
          <span aria-hidden="true" />
          {group.label}
        </p>
        <button type="button" className="icon-button" onClick={() => select(null)} aria-label="Close">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </header>

      <h2 className="sci-name">{organism.scientificName}</h2>
      <p className="card-descriptor">{organism.descriptor}</p>

      <dl className="facts">
        {organism.facts.map((f) => (
          <div key={f.label}>
            <dt>{f.label}</dt>
            <dd>{f.value}</dd>
          </div>
        ))}
      </dl>

      <section className="card-section">
        <h3>In this model</h3>
        <ul className="feature-list">
          {organism.modelFeatures.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </section>

      <section className="notice">
        <h3>Educational representation</h3>
        <p>This is a stylised 3D model, not a microscopy image.</p>
        <ul>
          {organism.modelNotes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </section>
    </aside>
  )
}
