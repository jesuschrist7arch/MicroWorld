import { useEffect } from 'react'
import { useStore } from '../state/store.js'
import { STATIONS_BY_ID } from '../data/stations.js'
import { click } from '../audio/sound.js'

// Appears when the scientist is standing at a station. Tap the button
// (or press E / Enter on a keyboard) to use it.
export default function InteractPrompt() {
  const nearId = useStore((s) => s.nearStationId)
  const fading = useStore((s) => s.fading)
  const panelOpen = useStore((s) => Boolean(s.panel))
  const station = nearId && STATIONS_BY_ID[nearId]

  const activate = () => {
    if (!station || useStore.getState().fading) return
    const store = useStore.getState()
    click()
    if (!station.ready) return store.showToast(`${station.name} opens in Stage ${station.stage}`)
    if (station.id === 'specimen') store.enterSpecimen(store.specimenId)
    else if (station.id === 'microscope') store.enterMicroscope()
    else if (station.id === 'library') store.openPanel('library')
    else if (station.id === 'incubator') store.enterGrowth()
    else if (station.id === 'history') store.openPanel('history')
    else if (station.id === 'quiz') store.startQuiz()
  }

  useEffect(() => {
    if (!station || panelOpen) return
    const onKey = (e) => {
      if (e.code === 'KeyE' || e.code === 'Enter') activate()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!station || fading || panelOpen) return null

  return (
    <div className="prompt glass" role="group" aria-label={station.name}>
      <div className="prompt-text">
        <p className="prompt-name">{station.name}</p>
        <p className="prompt-detail">{station.ready ? station.detail : `Opens in Stage ${station.stage}`}</p>
      </div>
      <button type="button" className="prompt-button" data-ready={station.ready} onClick={activate}>
        {station.action}
        <kbd className="key-hint">E</kbd>
      </button>
    </div>
  )
}
