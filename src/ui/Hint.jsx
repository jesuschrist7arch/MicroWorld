import { useStore } from '../state/store.js'

const touch = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches

// First-visit guidance. Disappears once the user selects something.
// The button gives keyboard and screen-reader users a way to select the specimen too.
export default function Hint() {
  const hasInteracted = useStore((s) => s.hasInteracted)
  const structureMode = useStore((s) => s.structureMode)
  const select = useStore((s) => s.select)
  if (hasInteracted || structureMode) return null

  return (
    <div className="hint">
      <button type="button" className="hint-button glass" onClick={() => select(useStore.getState().specimenId)}>
        <span className="hint-pulse" aria-hidden="true" />
        {touch ? 'Tap the organism to read about it' : 'Click the organism to read about it'}
      </button>
      <p className="hint-sub">{touch ? 'Drag to rotate · Pinch to zoom' : 'Drag to rotate · Scroll to zoom · Right-drag to pan'}</p>
      <p className="hint-sub">Sounds are designed atmosphere: microbes make no sound we could hear.</p>
    </div>
  )
}
