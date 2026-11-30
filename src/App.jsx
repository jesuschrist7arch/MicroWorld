import { lazy, Suspense, useState } from 'react'
import { useStore } from './state/store.js'
import { hasWebGL } from './utils/webgl.js'
import TopBar from './ui/TopBar.jsx'
import NavBar from './ui/NavBar.jsx'
import ScaleBar from './ui/ScaleBar.jsx'
import Toast from './ui/Toast.jsx'
import Hint from './ui/Hint.jsx'
import SelectionCard from './ui/SelectionCard.jsx'
import LoadingScreen from './ui/LoadingScreen.jsx'
import Fallback from './ui/Fallback.jsx'
import ErrorBoundary from './ui/ErrorBoundary.jsx'

// The 3D scene (and Three.js with it) is loaded as a separate file, so the
// page and loading screen appear straight away while the heavier code downloads.
const Scene = lazy(() => import('./scene/Scene.jsx'))

export default function App() {
  const [webgl] = useState(hasWebGL)
  const sceneReady = useStore((s) => s.sceneReady)
  const sceneFailed = useStore((s) => s.sceneFailed)

  if (!webgl) return <Fallback reason="unsupported" />
  if (sceneFailed) return <Fallback reason="lost" />

  return (
    <div className="app">
      <main className="viewport" aria-label="3D microscopic environment">
        <ErrorBoundary fallback={<Fallback reason="error" />}>
          <Suspense fallback={null}>
            <Scene />
          </Suspense>
        </ErrorBoundary>
      </main>

      {/* The interface floats above the 3D view. */}
      <TopBar />
      <NavBar />
      <ScaleBar />
      <Hint />
      <SelectionCard />
      <Toast />
      <LoadingScreen done={sceneReady} />
    </div>
  )
}
