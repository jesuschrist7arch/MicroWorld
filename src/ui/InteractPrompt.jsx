import { useEffect } from 'react'
import { useStore } from '../state/store.js'
import { STATIONS_BY_ID } from '../data/stations.js'

// Appears when the scientist is standing at a station. Tap the button
// (or press E / Enter on a keyboard) to use it.
export default function InteractPrompt() {
  const nearId = useStore((s) => s.nearStationId)
  const fading = useStore((s) => s.fading)
  const station = nearId && STATIONS_BY_ID[nearId]

  const activate = () => {
    if (!station || useStore.getState().fading) return
    if (station.ready && station.id === 'specimen') useStore.getState().enterSpecimen('ecoli')
    else useStore.getState().showToast(`${station.name} opens in Stage ${station.stage}`)
  }

  useEffect(() => {
    if (!station) return
    const onKey = (e) => {
      if (e.code === 'KeyE' || e.code === 'Enter') activate()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!station || fading) return null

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
