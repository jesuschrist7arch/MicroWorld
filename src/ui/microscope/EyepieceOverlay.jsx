import { useStore } from '../../state/store.js'
import { OBJECTIVES, fieldOfViewUm, resolutionUm, totalMagnification } from '../../data/optics.js'
import { useWindowSize } from '../useWindowSize.js'
import { eyepieceLayout } from './layout.js'

const NICE = [0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000]

const formatUm = (um) => (um >= 1000 ? `${um / 1000} mm` : `${um} µm`)

// Labels drawn over the eyepiece: magnification readout and a true scale bar.
export default function EyepieceOverlay() {
  const { width, height } = useWindowSize()
  const m = useStore((s) => s.microscope)
  const objective = OBJECTIVES[m.objective]
  const { cx, cy, d } = eyepieceLayout(width, height)
  const fieldUm = fieldOfViewUm(objective) / m.zoom
  const pxPerUm = d / fieldUm
  const bar = NICE.find((um) => um * pxPerUm >= 44) ?? NICE.at(-1)

  return (
    <div className="eyepiece" style={{ left: cx - d / 2, top: cy - d / 2, width: d, height: d }} aria-hidden="true">
      <div className="eyepiece-ring" data-dark={m.dark} />
      <p className="eyepiece-readout">
        <strong>{totalMagnification(objective) * m.zoom}×</strong>
        {m.zoom > 1 && <span> ({totalMagnification(objective)}× optical)</span>}
        <span> · field {formatUm(Math.round(fieldUm))} · resolves ~{resolutionUm(objective).toFixed(2)} µm</span>
      </p>
      <div className="eyepiece-scale" data-dark={m.dark}>
        <div style={{ width: bar * pxPerUm }} />
        <span>{formatUm(bar)}</span>
      </div>
    </div>
  )
}
