import { useStore } from '../state/store.js'
import { OBJECTIVES } from '../data/objectives.js'

// After the first-visit hint, the lab shows the next journal goal and opens the journal when tapped.
export default function GoalChip() {
  const progress = useStore((s) => s.progress)
  const hasWalked = useStore((s) => s.hasWalked)
  const openPanel = useStore((s) => s.openPanel)
  if (!hasWalked) return null
  const next = OBJECTIVES.find((o) => !o.done(progress))
  const done = OBJECTIVES.filter((o) => o.done(progress)).length

  return (
    <button type="button" className="goal-chip glass" onClick={() => openPanel('journal')}>
      <span className="goal-count">
        {done}/{OBJECTIVES.length}
      </span>
      <span className="goal-text">{next ? `Next goal: ${next.text}` : 'All goals complete!'}</span>
    </button>
  )
}
