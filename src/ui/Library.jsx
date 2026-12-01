import { useEffect, useRef } from 'react'
import { useStore } from '../state/store.js'
import { GROUPS, GROUP_ORDER, ORGANISMS, ORGANISM_LIST } from '../data/organisms.js'
import OrganismProfile from './OrganismProfile.jsx'

// The Microbe Library: every organism, grouped, with its full profile.
// Opened from the library terminal in the lab.
export default function Library() {
  const panel = useStore((s) => s.panel)
  const openPanel = useStore((s) => s.openPanel)
  const closePanel = useStore((s) => s.closePanel)
  const observed = useStore((s) => s.progress.observed)
  const enterSpecimen = useStore((s) => s.enterSpecimen)
  const enterMicroscope = useStore((s) => s.enterMicroscope)
  const closeRef = useRef()
  const open = panel?.type === 'library'
  const selected = open && panel.organismId ? ORGANISMS[panel.organismId] : null

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && closePanel()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, closePanel])

  if (!open) return null
  const seen = ORGANISM_LIST.filter((o) => observed[o.id]).length

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="Microbe Library">
      <div className="overlay-sheet glass">
        <header className="overlay-head">
          <div>
            <p className="eyebrow">MicroWorld</p>
            <h2>Microbe Library</h2>
            <p className="overlay-sub">
              {seen} of {ORGANISM_LIST.length} organisms observed
            </p>
          </div>
          <button ref={closeRef} type="button" className="icon-button" onClick={closePanel} aria-label="Close library">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </header>

        <div className="library" data-detail={Boolean(selected)}>
          <nav className="library-list" aria-label="Organisms">
            {GROUP_ORDER.map((g) => (
              <section key={g}>
                <h3 className="library-group" style={{ '--chip': GROUPS[g].color }}>
                  <span aria-hidden="true" />
                  {GROUPS[g].label}
                </h3>
                {ORGANISM_LIST.filter((o) => o.group === g).map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    className="library-card"
                    aria-current={selected?.id === o.id ? 'true' : undefined}
                    onClick={() => openPanel('library', { organismId: o.id })}
                  >
                    <span className="library-name">{o.scientificName}</span>
                    <span className="library-common">{o.commonName}</span>
                    <span className="library-seen" data-seen={Boolean(observed[o.id])}>
                      {observed[o.id] ? 'Observed' : 'Not yet observed'}
                    </span>
                  </button>
                ))}
              </section>
            ))}
          </nav>

          <section className="library-detail">
            {selected ? (
              <>
                <button type="button" className="library-back" onClick={() => openPanel('library')}>
                  ‹ All organisms
                </button>
                <OrganismProfile
                  key={selected.id}
                  organism={selected}
                  showModelNotes={false}
                  actions={
                    <>
                      <button type="button" className="button button-small" onClick={() => enterSpecimen(selected.id)}>
                        View 3D model
                      </button>
                      <button type="button" className="button button-small button-ghost" onClick={() => enterMicroscope(selected.slideId)}>
                        View under microscope
                      </button>
                    </>
                  }
                />
              </>
            ) : (
              <div className="library-empty">
                <p>Choose an organism to read its profile.</p>
                <p className="group-note">Each profile covers classification, characteristics, habitat, structure, reproduction and sources.</p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
