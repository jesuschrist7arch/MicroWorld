// Screen layout rules shared by the 3D scene and the HTML interface, in CSS pixels.
export const WIDE = 900
const TOP = 76

/** Panels sit at the side on wide screens and on phones held sideways; otherwise at the bottom. */
export const isSidePanel = (width, height) => width >= WIDE || (width > height && height <= 500)

/** Width taken by a side panel, including its margin. Matches .card / .scope-panel in CSS. */
export const sidePanelWidth = (width) => (width >= WIDE ? 384 : Math.min(360, width * 0.46) + 16)

/** Where the round eyepiece view sits on screen. */
export function eyepieceLayout(width, height) {
  if (isSidePanel(width, height)) {
    const short = width < WIDE
    const top = short ? 58 : TOP
    const bottom = short ? 12 : 100
    const areaW = width - sidePanelWidth(width)
    const d = Math.max(140, Math.min(areaW - 48, height - top - bottom - 34))
    return { cx: areaW / 2 + 8, cy: top + 30 + (height - top - 30 - bottom) / 2, d }
  }
  // Phones upright: eyepiece above the control sheet, with room for the readout above it.
  const top = TOP + 30
  const sheet = Math.min(320, height * 0.48)
  const d = Math.max(140, Math.min(width - 24, height - top - sheet - 16))
  return { cx: width / 2, cy: top + (height - top - sheet) / 2, d }
}
