import { useStore } from '../state/store.js'

const touch = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches

// First-visit guidance. Disappears once the user selects something.
// The button gives keyboard and screen-reader users a way to select the specimen too.
export default function Hint() {
  const hasInteracted = useStore((s) => s.hasInteracted)
  const select = useStore((s) => s.select)
  if (hasInteracted) return null

  return (
    <div className="hint">
      <button type="button" className="hint-button glass" onClick={() => select('ecoli')}>
        <span className="hint-pulse" aria-hidden="true" />
        {touch ? 'Tap the bacterium to inspect it' : 'Click the bacterium to inspect it'}
      </button>
      <p className="hint-sub">{touch ? 'Drag to rotate · Pinch to zoom' : 'Drag to rotate · Scroll to zoom · Right-drag to pan'}</p>
    </div>
  )
}
