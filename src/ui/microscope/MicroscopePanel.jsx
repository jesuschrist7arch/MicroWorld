import { useEffect } from 'react'
import { useStore } from '../../state/store.js'
import { SLIDES, SLIDES_BY_ID } from '../../data/slides.js'
import { OBJECTIVES, focusQuality } from '../../data/optics.js'
import { hasModel } from '../../organisms/available.js'

// Microscope controls: slide tray, objective lenses, illumination, digital zoom
// and focus. A side panel on wide screens, a bottom sheet on phones.
export default function MicroscopePanel({ hideIdentity = false, children }) {
  const m = useStore((s) => s.microscope)
  const setMicroscope = useStore((s) => s.setMicroscope)
  const loadSlide = useStore((s) => s.loadSlide)
  const enterSpecimen = useStore((s) => s.enterSpecimen)
  const slide = SLIDES_BY_ID[m.slideId]
  const objective = OBJECTIVES[m.objective]
  const quality = focusQuality(objective, m.focus - m.focalPlane)
  const focusLabel = quality > 0.85 ? 'Sharp' : quality > 0.4 ? 'Nearly there' : 'Out of focus'

  // Journal goals: sharp focus at 1000× and trying dark-field. Only counted at the
  // regular microscope, because the quiz focuses slides and picks the lighting for you.
  const sharpAt1000 = quality > 0.85 && objective.magnification === 100 && !hideIdentity
  useEffect(() => {
    if (sharpAt1000) useStore.getState().markProgress('sharp1000')
  }, [sharpAt1000])
  const userDark = m.dark && !hideIdentity
  useEffect(() => {
    if (userDark) useStore.getState().markProgress('darkfield')
  }, [userDark])

  const nudge = (amount) => setMicroscope({ focus: Math.max(-60, Math.min(60, +(m.focus + amount).toFixed(2))) })

  return (
    <aside className="scope-panel glass" aria-label="Microscope controls">
      {!hideIdentity && (
        <section className="scope-section">
          <h3>Slide tray</h3>
          <div className="slide-tray" role="radiogroup" aria-label="Slides">
            {SLIDES.map((s) => (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={s.id === m.slideId}
                className="slide-chip"
                onClick={() => loadSlide(s.id)}
              >
                <span className="slide-glass" style={{ '--tint': s.stainStrength ? s.stain : s.kind === 5 ? '#7fbf5a' : '#cfd8da' }} />
                <span className="slide-name">{s.label}</span>
                <span className="slide-prep">{s.preparation}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {children}

      <section className="scope-section">
        <h3>Objective lens</h3>
        <div className="segmented" role="radiogroup" aria-label="Objective lens">
          {OBJECTIVES.map((o, i) => (
            <button key={o.id} type="button" role="radio" aria-checked={i === m.objective} onClick={() => setMicroscope({ objective: i })}>
              <span className="lens-band" style={{ background: o.color }} />
              {o.magnification}×{o.oil && <small> oil</small>}
            </button>
          ))}
        </div>
      </section>

      <section className="scope-section scope-two">
        <div>
          <h3>Illumination</h3>
          <div className="segmented" role="radiogroup" aria-label="Illumination">
            <button type="button" role="radio" aria-checked={!m.dark} onClick={() => setMicroscope({ dark: false })}>
              Bright-field
            </button>
            <button type="button" role="radio" aria-checked={m.dark} onClick={() => setMicroscope({ dark: true })}>
              Dark-field
            </button>
          </div>
        </div>
        <div>
          <h3>Digital zoom</h3>
          <div className="segmented" role="radiogroup" aria-label="Digital zoom">
            {[1, 2, 4].map((z) => (
              <button key={z} type="button" role="radio" aria-checked={m.zoom === z} onClick={() => setMicroscope({ zoom: z })}>
                {z}×
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="scope-section">
        <div className="focus-head">
          <h3>Focus</h3>
          <span className="focus-status" data-quality={quality > 0.85 ? 'sharp' : quality > 0.4 ? 'near' : 'off'}>
            <span className="focus-meter" style={{ '--q': quality }} />
            {focusLabel}
          </span>
        </div>
        <div className="focus-controls">
          <label className="focus-coarse">
            <span>Coarse</span>
            <input
              type="range"
              min={-60}
              max={60}
              step={0.5}
              value={m.focus}
              onChange={(e) => setMicroscope({ focus: Number(e.target.value) })}
              aria-label="Coarse focus"
            />
          </label>
          <div className="focus-fine" role="group" aria-label="Fine focus">
            <span>Fine</span>
            <button type="button" onClick={() => nudge(-0.1)} aria-label="Fine focus down">
              −
            </button>
            <button type="button" onClick={() => nudge(0.1)} aria-label="Fine focus up">
              +
            </button>
          </div>
        </div>
      </section>

      {!hideIdentity && (
        <section className="scope-section scope-info">
          <p className="scope-slide-name">
            <em>{slide.label}</em> · {slide.preparation}
          </p>
          <p className="scope-note">{slide.note}</p>
          <p className="scope-tip">
            Tip: start at 4× and focus with Coarse, then switch up. Drag the view to move the slide.
            {objective.oil && ' The 100× lens is used with a drop of immersion oil between lens and slide.'}
          </p>
          {hasModel(slide.organismId) && (
            <button type="button" className="button" onClick={() => enterSpecimen(slide.organismId)}>
              Open 3D model
            </button>
          )}
        </section>
      )}
    </aside>
  )
}
