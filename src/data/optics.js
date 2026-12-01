// Real light-microscope optics, used to drive the simulated eyepiece view.
//
// Field of view (FOV) = eyepiece field number ÷ objective magnification.
// A common student eyepiece is 10× with a field number of 18 mm.
// Resolution (Abbe limit) = wavelength ÷ (2 × numerical aperture), using green
// light (~0.55 µm). Typical numerical apertures (NA) for each objective are below.
// Sources: Evident/Olympus "Field Number and Field of View";
// OpenStax Microbiology 2.3 "Instruments of Microscopy".

export const EYEPIECE = { magnification: 10, fieldNumberMm: 18 }
export const WAVELENGTH_UM = 0.55

export const OBJECTIVES = [
  { id: '4x', magnification: 4, na: 0.1, color: '#d8423a', oil: false },
  { id: '10x', magnification: 10, na: 0.25, color: '#e9c43b', oil: false },
  { id: '40x', magnification: 40, na: 0.65, color: '#6fc0e8', oil: false },
  { id: '100x', magnification: 100, na: 1.25, color: '#f4f4f4', oil: true },
]

export const fieldOfViewUm = (objective) => (EYEPIECE.fieldNumberMm * 1000) / objective.magnification
export const resolutionUm = (objective) => WAVELENGTH_UM / (2 * objective.na)
export const totalMagnification = (objective) => objective.magnification * EYEPIECE.magnification

/**
 * Blur (µm) for a given focus error. Defocus blur grows with the objective's NA,
 * so high-power objectives have a much thinner zone of sharp focus (depth of
 * field): roughly 55 µm at 4× but only about 0.5 µm at 100×.
 */
export function blurUm(objective, focusErrorUm) {
  const r = resolutionUm(objective) * 0.5
  const d = Math.abs(focusErrorUm) * objective.na * 0.4
  return Math.sqrt(r * r + d * d)
}

/** 0 (very blurred) … 1 (sharp), for the focus indicator. */
export function focusQuality(objective, focusErrorUm) {
  const ratio = blurUm(objective, focusErrorUm) / (resolutionUm(objective) * 0.5)
  return Math.max(0, Math.min(1, 1.6 - ratio * 0.6))
}
