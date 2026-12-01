import { useEffect } from 'react'
import { useStore } from '../state/store.js'
import { ORGANISMS } from '../data/organisms.js'
import { STRUCTURES } from '../data/structures.js'

// Explains the selected structure, with a list of all of them for this organism.
export default function StructurePanel() {
  const specimenId = useStore((s) => s.specimenId)
  const structureId = useStore((s) => s.structureId)
  const setStructure = useStore((s) => s.setStructure)
  const setStructureMode = useStore((s) => s.setStructureMode)
  const list = STRUCTURES[specimenId]
  const current = list.find((s) => s.id === structureId)

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setStructureMode(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setStructureMode])

  return (
    <aside className="card glass structure-panel" aria-label="Structures">
      <button type="button" className="icon-button card-close" onClick={() => setStructureMode(false)} aria-label="Close structures">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
      <p className="eyebrow">Cell structures</p>
      <h2 className="structure-title">
        <em>{ORGANISMS[specimenId].scientificName}</em>
      </h2>
      <div className="structure-chips" role="radiogroup" aria-label="Structures">
        {list.map((st) => (
          <button key={st.id} type="button" role="radio" aria-checked={st.id === structureId} onClick={() => setStructure(st.id)}>
            {st.name}
          </button>
        ))}
      </div>
      {current ? (
        <section className="structure-detail" aria-live="polite">
          <h3>{current.name}</h3>
          <p>
            {current.simplified && <span className="badge">Simplified</span>}
            {current.text}
          </p>
        </section>
      ) : (
        <p className="group-note">Tap a label on the model, or a name above, to highlight a structure and read what it does.</p>
      )}
      <p className="group-note">Labels mark approximate positions on a stylised model.</p>
    </aside>
  )
}
