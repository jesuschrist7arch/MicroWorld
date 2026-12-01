import { useStore } from '../state/store.js'

const NICE_LENGTHS = [0.01, 0.02, 0.025, 0.05, 0.1, 0.2, 0.25, 0.5, 1, 2, 5, 10, 20, 25, 50, 100, 200] // µm

const format = (um) => (um < 1 ? `${Math.round(um * 1000)} nm` : `${um} µm`)

// A microscope-style scale bar. Picks a round length that draws 50–130 px wide.
export default function ScaleBar() {
  const px = useStore((s) => s.pxPerMicron)
  if (!px) return null

  const microns = NICE_LENGTHS.find((l) => l * px >= 50) ?? NICE_LENGTHS.at(-1)
  const width = Math.min(microns * px, 160)

  return (
    <div className="scalebar" aria-label={`Scale: bar equals ${format(microns)}`}>
      <div className="scalebar-line" style={{ width }} />
      <span>{format(microns)}</span>
    </div>
  )
}
