import { useEffect, useRef, useState } from 'react'
import { useStore } from '../state/store.js'
import { OBJECTIVES } from '../data/objectives.js'
import { GROUPS, ORGANISM_LIST } from '../data/organisms.js'
import { HISTORY } from '../data/history.js'

// The Lab Journal: goals, organisms observed and quiz score. Saved on this device.
export default function Journal() {
  const panel = useStore((s) => s.panel)
  const closePanel = useStore((s) => s.closePanel)
  const progress = useStore((s) => s.progress)
  const resetProgress = useStore((s) => s.resetProgress)
  const enterSpecimen = useStore((s) => s.enterSpecimen)
  const quality = useStore((s) => s.quality)
  const setQuality = useStore((s) => s.setQuality)
  const [confirming, setConfirming] = useState(false)
  const closeRef = useRef()
  const open = panel?.type === 'journal'

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && closePanel()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, closePanel])

  if (!open) return null
  const done = OBJECTIVES.filter((o) => o.done(progress)).length

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="Lab Journal">
      <div className="overlay-sheet glass">
        <header className="overlay-head">
          <div>
            <p className="eyebrow">MicroWorld</p>
            <h2>Lab Journal</h2>
            <p className="overlay-sub">
              {done} of {OBJECTIVES.length} goals complete
            </p>
          </div>
          <button ref={closeRef} type="button" className="icon-button" onClick={closePanel} aria-label="Close journal">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </header>
        <div className="journal">
          <div className="journal-progress" style={{ '--p': done / OBJECTIVES.length }} aria-hidden="true" />

          <section>
            <h3 className="journal-h">Goals</h3>
            <ul className="goals">
              {OBJECTIVES.map((o) => {
                const ok = Boolean(o.done(progress))
                return (
                  <li key={o.id} data-done={ok}>
                    <span className="goal-check" aria-hidden="true">
                      {ok ? '✓' : ''}
                    </span>
                    {o.text}
                    <span className="sr-only">{ok ? ' (done)' : ' (not yet)'}</span>
                  </li>
                )
              })}
            </ul>
          </section>

          <section>
            <h3 className="journal-h">Organisms observed</h3>
            <div className="journal-organisms">
              {ORGANISM_LIST.map((o) => (
                <button key={o.id} type="button" className="journal-organism" data-seen={Boolean(progress.observed[o.id])} style={{ '--chip': GROUPS[o.group].color }} onClick={() => enterSpecimen(o.id)}>
                  <span className="journal-dot" aria-hidden="true" />
                  <em>{o.scientificName}</em>
                  <small>{progress.observed[o.id] ? 'Observed' : 'Not yet'}</small>
                </button>
              ))}
            </div>
          </section>

          <section className="journal-stats">
            <div>
              <strong>{progress.quizBest ?? 0} / 6</strong>
              <span>Best quiz score</span>
            </div>
            <div>
              <strong>
                {Object.keys(progress.history ?? {}).length} / {HISTORY.length}
              </strong>
              <span>Discoveries read</span>
            </div>
          </section>

          <section>
            <h3 className="journal-h">Graphics</h3>
            <div className="segmented journal-quality" role="radiogroup" aria-label="Graphics quality">
              <button type="button" role="radio" aria-checked={quality === 'high'} onClick={() => setQuality('high')}>
                High
              </button>
              <button type="button" role="radio" aria-checked={quality === 'low'} onClick={() => setQuality('low')}>
                Low (smoother on older phones)
              </button>
            </div>
            <p className="group-note">MicroWorld switches to Low by itself if the frame rate drops.</p>
          </section>

          <section className="journal-reset">
            {confirming ? (
              <>
                <p>Erase all progress on this device?</p>
                <button
                  type="button"
                  className="button button-small"
                  onClick={() => {
                    resetProgress()
                    setConfirming(false)
                  }}
                >
                  Yes, erase
                </button>
                <button type="button" className="button button-small button-ghost" onClick={() => setConfirming(false)}>
                  Cancel
                </button>
              </>
            ) : (
              <button type="button" className="text-button" onClick={() => setConfirming(true)}>
                Reset progress
              </button>
            )}
            <p className="group-note">Progress is saved in this browser only.</p>
          </section>
        </div>
      </div>
    </div>
  )
}
