import { useEffect, useRef } from 'react'
import { useStore } from '../state/store.js'
import { HISTORY, initials } from '../data/history.js'

const NONE_READ = {}

// The Discovery Wall: a timeline of how microorganisms were discovered.
export default function HistoryPanel() {
  const panel = useStore((s) => s.panel)
  const openPanel = useStore((s) => s.openPanel)
  const closePanel = useStore((s) => s.closePanel)
  // Select the stored object itself (not a new {} each time, which would re-render forever).
  const read = useStore((s) => s.progress.history) ?? NONE_READ
  const markHistoryRead = useStore((s) => s.markHistoryRead)
  const closeRef = useRef()
  const open = panel?.type === 'history'
  const entry = open && panel.entryId ? HISTORY.find((h) => h.id === panel.entryId) : null

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && closePanel()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, closePanel])

  useEffect(() => {
    if (entry) markHistoryRead(entry.id)
  }, [entry, markHistoryRead])

  if (!open) return null

  const go = (action) => {
    const s = useStore.getState()
    if (action.type === 'specimen') s.enterSpecimen(action.id)
    else if (action.type === 'slide') s.enterMicroscope(action.id)
    else if (action.type === 'microscope') s.enterMicroscope()
  }

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="Discovery Wall">
      <div className="overlay-sheet glass">
        <header className="overlay-head">
          <div>
            <p className="eyebrow">MicroWorld</p>
            <h2>Discovery Wall</h2>
            <p className="overlay-sub">How we learned the invisible world exists · {Object.keys(read).length} of {HISTORY.length} read</p>
          </div>
          <button ref={closeRef} type="button" className="icon-button" onClick={closePanel} aria-label="Close Discovery Wall">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </header>

        <div className="library" data-detail={Boolean(entry)}>
          <nav className="library-list timeline" aria-label="Timeline">
            <ol>
              {HISTORY.map((h) => (
                <li key={h.id}>
                  <button type="button" className="timeline-item" aria-current={entry?.id === h.id ? 'true' : undefined} onClick={() => openPanel('history', { entryId: h.id })}>
                    <span className="timeline-year">{h.year}</span>
                    <span className="timeline-name">{h.people.join(' & ')}</span>
                    <span className="timeline-title">{h.title}</span>
                    {read[h.id] && <span className="timeline-read">Read</span>}
                  </button>
                </li>
              ))}
            </ol>
          </nav>

          <section className="library-detail">
            {entry ? (
              <article className="history-entry">
                <button type="button" className="library-back" onClick={() => openPanel('history')}>
                  ‹ Timeline
                </button>
                <div className="history-head">
                  <Portrait entry={entry} />
                  <div>
                    <p className="timeline-year">{entry.year}</p>
                    <h3 className="history-title">{entry.title}</h3>
                    <p className="history-people">{entry.people.join(' and ')}</p>
                  </div>
                </div>
                <section className="card-section">
                  <h3>What happened</h3>
                  <p>{entry.text}</p>
                </section>
                <section className="card-section">
                  <h3>Why it mattered</h3>
                  <p>{entry.significance}</p>
                </section>
                {entry.related.length > 0 && (
                  <div className="profile-actions">
                    {entry.related.map((r) => (
                      <button key={r.label} type="button" className="button button-small button-ghost" onClick={() => go(r.action)}>
                        {r.label}
                      </button>
                    ))}
                  </div>
                )}
                <section className="card-section">
                  <h3>Sources</h3>
                  <ul className="references">
                    {entry.references.map((r) => (
                      <li key={r.url}>
                        <a href={r.url} target="_blank" rel="noreferrer">
                          {r.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              </article>
            ) : (
              <div className="library-empty">
                <p>Choose a discovery from the timeline.</p>
                <p className="group-note">From the first microscopes in the 1600s to the electron microscope in 1931.</p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}

// A public-domain historical portrait when one has been added; otherwise
// initials, with a note saying why there's no picture.
function Portrait({ entry }) {
  if (entry.portrait) {
    return (
      <figure className="portrait">
        <img src={entry.portrait.src} alt={`Portrait of ${entry.people.join(' and ')}`} />
        <figcaption>
          {entry.portrait.credit} · {entry.portrait.license}
        </figcaption>
      </figure>
    )
  }
  return (
    <figure className="portrait portrait-empty">
      <span aria-hidden="true">{initials(entry)}</span>
      <figcaption>{entry.portraitNote ?? 'Historical portrait not yet added.'}</figcaption>
    </figure>
  )
}
