import EColi from './EColi.jsx'
import SAureus from './SAureus.jsx'
import T4 from './T4.jsx'
import Yeast from './Yeast.jsx'
import Paramecium from './Paramecium.jsx'
import Chlamydomonas from './Chlamydomonas.jsx'

export { hasModel } from './available.js'

// How each organism appears in the specimen view.
//   scale:    scene units per micrometre. Organisms range from 0.2 µm (T4) to
//             about 220 µm (Paramecium), so each is magnified to a similar
//             on-screen size. The scale bar accounts for this.
//   rotation: how the model is turned for display.
//   hitRadius: size of the invisible tap target, in scene units.
//   background: how many distant, simplified copies drift in the fog.
export const MODELS = {
  ecoli: { Component: EColi, scale: 1, rotation: [0.12, 0, -Math.PI / 2], hitRadius: 1.25, background: 8 },
  saureus: { Component: SAureus, scale: 0.62, rotation: [0.3, 0.4, 0], hitRadius: 1.5, background: 7 },
  t4: { Component: T4, scale: 9, rotation: [0.15, 0, 0.12], position: [0, 0.2, 0], hitRadius: 1.3, background: 10 },
  yeast: { Component: Yeast, scale: 0.36, rotation: [0, 0, 0.25], position: [0, -0.25, 0], hitRadius: 1.5, background: 7 },
  paramecium: { Component: Paramecium, scale: 0.016, rotation: [0.5, 0, -Math.PI / 2], hitRadius: 1.8, background: 4 },
  chlamydomonas: { Component: Chlamydomonas, scale: 0.18, rotation: [0, 0, 0.2], position: [0, -0.3, 0], hitRadius: 1.2, background: 5 },
}

// Camera when an organism is selected (scene units).
export const SELECTED_VIEW = { position: [1.4, 1.3, 4.6], target: [-0.3, 0, 0] }
export const OVERVIEW = { position: [0, 1.2, 9], target: [0, 0, 0] }
