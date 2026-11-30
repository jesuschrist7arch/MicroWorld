import { useStore } from '../state/store.js'

const touch = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches

// First-visit guidance in the lab. Disappears after a couple of metres of walking.
export default function LabHint() {
  const hasWalked = useStore((s) => s.hasWalked)
  if (hasWalked) return null
  return (
    <div className="lab-hint glass" role="status">
      <p className="lab-hint-title">Walk to the glowing Specimen Station</p>
      <p className="lab-hint-sub">
        {touch ? 'Left thumb: walk · Right thumb: look · Pinch: zoom' : 'WASD or arrows: walk · Shift: run · Drag: look · Scroll: zoom'}
      </p>
    </div>
  )
}
