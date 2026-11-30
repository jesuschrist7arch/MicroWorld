import { useStore } from '../state/store.js'

const NICE_LENGTHS = [0.1, 0.2, 0.25, 0.5, 1, 2, 5, 10] // µm

// A microscope-style scale bar. Picks a round length that draws 50–130 px wide.
export default function ScaleBar() {
  const px = useStore((s) => s.pxPerMicron)
  if (!px) return null

  const microns = NICE_LENGTHS.find((l) => l * px >= 50) ?? NICE_LENGTHS.at(-1)
  const width = Math.min(microns * px, 160)

  return (
    <div className="scalebar" aria-label={`Scale: bar equals ${microns} micrometres`}>
      <div className="scalebar-line" style={{ width }} />
      <span>{microns} µm</span>
    </div>
  )
}
