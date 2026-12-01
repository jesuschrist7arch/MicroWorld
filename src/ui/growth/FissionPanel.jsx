import { useEffect, useRef, useState } from 'react'
import { useStore } from '../../state/store.js'
import { FISSION_NOTES, FISSION_STAGES, REAL_CYCLE_MINUTES, stageAt } from '../../data/fission.js'
import { fission, seekFission } from '../../scene/growth/fissionState.js'
import { click } from '../../audio/sound.js'

/** The animation's position, read ~12 times a second (often enough for the interface). */
function useFissionTime() {
  const [t, setT] = useState(fission.t)
  useEffect(() => {
    let id
    let last = 0
    const tick = (now) => {
      if (now - last > 80) {
        last = now
        setT(fission.t)
      }
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [])
  return t
}

// Playback controls and stage-by-stage explanation for the binary fission animation.
export default function FissionPanel() {
  const t = useFissionTime()
  const { playing, speed } = useStore((s) => s.growth)
  const setGrowth = useStore((s) => s.setGrowth)
  const stage = stageAt(t)
  const lastStage = useRef(stage.id)

  // A soft chime when a new stage begins.
  useEffect(() => {
    if (stage.id !== lastStage.current) click()
    lastStage.current = stage.id
  }, [stage.id])

  const seek = (value) => {
    seekFission(value)
    setGrowth({}) // refresh the interface straight away
  }
  const replay = () => {
    seekFission(0)
    setGrowth({ playing: true })
  }

  return (
    <aside className="card glass fission-panel" aria-label="Binary fission">
      <p className="eyebrow">Growth and reproduction</p>
      <h2 className="fission-title">Binary fission</h2>
      <p className="card-descriptor">
        <em>Escherichia coli</em> · educational animation
      </p>

      <div className="fission-controls">
        <button type="button" className="round-button" onClick={replay} aria-label="Replay from the start">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5" />
          </svg>
        </button>
        <button
          type="button"
          className="round-button round-primary"
          onClick={() => (t >= 1 ? replay() : setGrowth({ playing: !playing }))}
          aria-label={playing ? 'Pause' : 'Play'}
        >
          {playing ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M7 5l12 7-12 7z" />
            </svg>
          )}
        </button>
        <div className="segmented fission-speed" role="radiogroup" aria-label="Speed">
          {[0.5, 1, 2].map((v) => (
            <button key={v} type="button" role="radio" aria-checked={speed === v} onClick={() => setGrowth({ speed: v })}>
              {v}×
            </button>
          ))}
        </div>
      </div>

      <label className="fission-scrub">
        <input type="range" min={0} max={1000} value={Math.round(t * 1000)} onChange={(e) => seek(Number(e.target.value) / 1000)} aria-label="Animation position" />
        <span>
          ≈ {Math.round(t * REAL_CYCLE_MINUTES)} of {REAL_CYCLE_MINUTES} min (ideal conditions)
        </span>
      </label>

      <ol className="fission-stages">
        {FISSION_STAGES.map((s, i) => (
          <li key={s.id}>
            <button type="button" aria-current={s.id === stage.id ? 'step' : undefined} data-done={t >= s.end} onClick={() => seek(s.start + 0.001)}>
              <span className="fission-num">{i + 1}</span>
              {s.name}
            </button>
          </li>
        ))}
      </ol>

      <section className="structure-detail" aria-live="polite">
        <h3>
          {FISSION_STAGES.indexOf(stage) + 1}. {stage.name}
        </h3>
        <p>{stage.text}</p>
      </section>

      <section className="notice">
        <h3>About this animation</h3>
        <ul>
          {FISSION_NOTES.map((n) => (
            <li key={n.text}>
              {n.simplified && <span className="badge">Simplified</span>}
              {n.text}
            </li>
          ))}
        </ul>
      </section>
    </aside>
  )
}
