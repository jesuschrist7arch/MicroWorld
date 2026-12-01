// Where the round eyepiece view sits on screen, in CSS pixels.
// Shared by the shader (3D canvas) and the HTML overlay so they line up exactly.
export const WIDE = 900
const SIDE_PANEL = 384
const TOP = 76

export function eyepieceLayout(width, height) {
  if (width >= WIDE) {
    const areaW = width - SIDE_PANEL
    const d = Math.max(160, Math.min(areaW - 64, height - 190))
    return { cx: areaW / 2 + 12, cy: TOP + (height - TOP - 100) / 2, d }
  }
  // Phones: eyepiece above the control sheet, with room for the readout above it.
  const top = TOP + 30
  const sheet = Math.min(320, height * 0.48)
  const d = Math.max(140, Math.min(width - 24, height - top - sheet - 16))
  return { cx: width / 2, cy: top + (height - top - sheet) / 2, d }
}
