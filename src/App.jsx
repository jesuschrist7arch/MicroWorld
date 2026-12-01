import { lazy, Suspense, useState } from 'react'
import { useStore } from './state/store.js'
import { hasWebGL } from './utils/webgl.js'
import TopBar from './ui/TopBar.jsx'
import NavBar from './ui/NavBar.jsx'
import ScaleBar from './ui/ScaleBar.jsx'
import Toast from './ui/Toast.jsx'
import Hint from './ui/Hint.jsx'
import SelectionCard from './ui/SelectionCard.jsx'
import Joystick from './ui/Joystick.jsx'
import InteractPrompt from './ui/InteractPrompt.jsx'
import LabHint from './ui/LabHint.jsx'
import Fader from './ui/Fader.jsx'
import MicroscopePanel from './ui/microscope/MicroscopePanel.jsx'
import EyepieceOverlay from './ui/microscope/EyepieceOverlay.jsx'
import Library from './ui/Library.jsx'
import SoundDirector from './ui/SoundDirector.jsx'
import StructurePanel from './ui/StructurePanel.jsx'
import SpecimenToolbar from './ui/SpecimenToolbar.jsx'
import FissionPanel from './ui/growth/FissionPanel.jsx'
import HistoryPanel from './ui/HistoryPanel.jsx'
import Journal from './ui/Journal.jsx'
import GoalChip from './ui/GoalChip.jsx'
import QuizBox from './ui/microscope/QuizBox.jsx'
import LoadingScreen from './ui/LoadingScreen.jsx'
import Fallback from './ui/Fallback.jsx'
import ErrorBoundary from './ui/ErrorBoundary.jsx'

// The 3D scene (and Three.js with it) is loaded as a separate file, so the
// page and loading screen appear straight away while the heavier code downloads.
const Scene = lazy(() => import('./scene/Scene.jsx'))

const touch = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches

export default function App() {
  const [webgl] = useState(hasWebGL)
  const world = useStore((s) => s.world)
  const structureMode = useStore((s) => s.structureMode)
  const inQuiz = useStore((s) => Boolean(s.quiz))
  const sceneReady = useStore((s) => s.sceneReady)
  const sceneFailed = useStore((s) => s.sceneFailed)

  if (!webgl) return <Fallback reason="unsupported" />
  if (sceneFailed) return <Fallback reason="lost" />

  return (
    <div className="app" data-world={world}>
      <main className="viewport" aria-label="3D MicroWorld laboratory">
        <ErrorBoundary fallback={<Fallback reason="error" />}>
          <Suspense fallback={null}>
            <Scene />
          </Suspense>
        </ErrorBoundary>
      </main>

      {/* The interface floats above the 3D view. */}
      <TopBar />
      {world === 'lab' && (
        <>
          {touch && <Joystick />}
          <LabHint />
          <GoalChip />
          <InteractPrompt />
        </>
      )}
      {world === 'specimen' && (
        <>
          <ScaleBar />
          <Hint />
          <SpecimenToolbar />
          {structureMode ? <StructurePanel /> : <SelectionCard />}
        </>
      )}
      {world === 'growth' && (
        <>
          <ScaleBar />
          <FissionPanel />
        </>
      )}
      {world === 'microscope' && (
        <>
          <EyepieceOverlay />
          {inQuiz ? (
            <MicroscopePanel hideIdentity>
              <QuizBox />
            </MicroscopePanel>
          ) : (
            <MicroscopePanel />
          )}
        </>
      )}
      <NavBar />
      <Library />
      <HistoryPanel />
      <Journal />
      <Toast />
      <Fader />
      <SoundDirector />
      <LoadingScreen done={sceneReady} />
    </div>
  )
}
