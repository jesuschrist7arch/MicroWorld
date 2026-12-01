import { Html } from '@react-three/drei'
import { useStore } from '../../state/store.js'
import { STRUCTURES } from '../../data/structures.js'
import { ANCHORS } from '../../organisms/anchors.js'

// HTML labels pinned to points on the model. They move with it as you rotate
// the view. Tap one to highlight that structure and read about it.
export default function StructureLabels({ organismId }) {
  const structureId = useStore((s) => s.structureId)
  const setStructure = useStore((s) => s.setStructure)
  const anchors = ANCHORS[organismId]

  return STRUCTURES[organismId].map((st) => (
    <Html key={st.id} position={anchors[st.id]} zIndexRange={[25, 10]} style={{ pointerEvents: 'none' }}>
      <button
        type="button"
        className="structure-label"
        aria-pressed={structureId === st.id}
        onClick={() => setStructure(st.id)}
      >
        <span className="structure-dot" aria-hidden="true" />
        {st.name}
      </button>
    </Html>
  ))
}
