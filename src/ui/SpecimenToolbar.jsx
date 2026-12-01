import { useStore } from '../state/store.js'

// Switches the specimen view between reading the profile and inspecting structures.
export default function SpecimenToolbar() {
  const structureMode = useStore((s) => s.structureMode)
  const setStructureMode = useStore((s) => s.setStructureMode)
  return (
    <div className="specimen-toolbar">
      <button type="button" className="toolbar-button glass" aria-pressed={structureMode} onClick={() => setStructureMode(!structureMode)}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
          <circle cx="8" cy="12" r="4.5" />
          <path d="M12 9.5l5-4h3M12.5 13.5l4.5 4h3" />
        </svg>
        {structureMode ? 'Hide structures' : 'Structures'}
      </button>
    </div>
  )
}
