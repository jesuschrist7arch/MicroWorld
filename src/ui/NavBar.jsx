import { SECTIONS } from '../data/navigation.js'
import { useStore } from '../state/store.js'

// Bottom tab bar on phones, a floating pill at the top on larger screens (see CSS).
export default function NavBar() {
  const mode = useStore((s) => s.mode)
  const setMode = useStore((s) => s.setMode)
  const showToast = useStore((s) => s.showToast)

  return (
    <nav className="nav" aria-label="Sections">
      {SECTIONS.map((section) => (
        <button
          key={section.id}
          type="button"
          className="nav-item"
          aria-current={mode === section.id ? 'page' : undefined}
          aria-disabled={!section.ready || undefined}
          onClick={() => {
            if (section.ready) setMode(section.id)
            else showToast(`${section.fullLabel ?? section.label} arrives in Stage ${section.stage}`)
          }}
        >
          <NavIcon id={section.id} />
          <span>{section.label}</span>
        </button>
      ))}
    </nav>
  )
}

function NavIcon({ id }) {
  const common = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
  switch (id) {
    case 'explore':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M15.5 8.5l-2 5-5 2 2-5z" />
        </svg>
      )
    case 'library':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
          <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
          <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
          <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
        </svg>
      )
    case 'structures':
      return (
        <svg {...common}>
          <rect x="3.5" y="7" width="17" height="10" rx="5" />
          <rect x="7" y="9.6" width="10" height="4.8" rx="2.4" />
        </svg>
      )
    case 'growth':
      return (
        <svg {...common}>
          <rect x="2.5" y="8" width="8.5" height="8" rx="4" />
          <rect x="13" y="8" width="8.5" height="8" rx="4" />
        </svg>
      )
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M9.6 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.4" />
          <circle cx="12" cy="16.8" r=".6" fill="currentColor" />
        </svg>
      )
  }
}
