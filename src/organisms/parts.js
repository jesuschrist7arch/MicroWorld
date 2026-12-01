// Helpers shared by the organism models.

/**
 * Makes the materials of one structure glow and pulse, to highlight it when a
 * label is selected (Stage 6). Call every frame with the materials grouped by
 * structure id. Materials need an emissive colour.
 */
export function pulseParts(partMaterials, focusId, time) {
  for (const id in partMaterials) {
    const boost = id === focusId ? 0.9 + 0.5 * Math.sin(time * 5) : 0
    for (const m of partMaterials[id]) {
      if (m.userData.baseEmissive === undefined) m.userData.baseEmissive = m.emissiveIntensity ?? 0
      const target = m.userData.baseEmissive + boost
      m.emissiveIntensity += (target - m.emissiveIntensity) * 0.2
    }
  }
}

/** Frees the GPU memory held by a set of materials and geometries. */
export function disposeAll(...things) {
  for (const t of things.flat()) {
    if (!t) continue
    if (typeof t.dispose === 'function') t.dispose()
    else if (typeof t === 'object') Object.values(t).forEach((v) => v?.dispose?.())
  }
}
