import { STATIONS } from '../data/stations.js'
import { useStore } from '../state/store.js'

// Quick travel: each item takes you to a station in the lab.
// Bottom tab bar on phones, a floating bar along the bottom on larger screens.
export default function NavBar() {
  const world = useStore((s) => s.world)
  const nearId = useStore((s) => s.nearStationId)
  const goToStation = useStore((s) => s.goToStation)
  const current = world === 'specimen' ? 'specimen' : nearId

  return (
    <nav className="nav" aria-label="Lab stations">
      {STATIONS.map((station) => (
        <button
          key={station.id}
          type="button"
          className="nav-item"
          data-ready={station.ready}
          aria-current={current === station.id ? 'location' : undefined}
          aria-label={`Go to ${station.name}${station.ready ? '' : ` (opens in Stage ${station.stage})`}`}
          onClick={() => goToStation(station.id)}
        >
          <NavIcon id={station.id} />
          <span>{station.navLabel}</span>
        </button>
      ))}
    </nav>
  )
}

function NavIcon({ id }) {
  const common = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
  switch (id) {
    case 'specimen':
      return (
        <svg {...common}>
          <rect x="3.5" y="8" width="17" height="8" rx="4" />
          <path d="M8 12c1.3-1.6 2.7-1.6 4 0s2.7 1.6 4 0" />
        </svg>
      )
    case 'microscope':
      return (
        <svg {...common}>
          <path d="M6 21h12M9 17h6M12 17v-3M9.5 4.5l3 1.7-3.4 6-3-1.7zM12 14a4 4 0 0 0 4-4" />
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
    case 'incubator':
      return (
        <svg {...common}>
          <rect x="2.5" y="8" width="8.5" height="8" rx="4" />
          <rect x="13" y="8" width="8.5" height="8" rx="4" />
        </svg>
      )
    case 'history':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5V12l3 2" />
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
