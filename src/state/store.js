import { create } from 'zustand'

const FADE_MS = 380

// One shared store for state that both the 3D scene and the HTML interface
// need to read. Components subscribe to the slices they use, e.g.
//   const world = useStore((s) => s.world)
export const useStore = create((set, get) => ({
  // Which world is on screen:
  //   'lab'      — the walkable laboratory (1 unit = 1 metre)
  //   'specimen' — the microscopic view of one organism (1 unit = 1 µm)
  world: 'lab',
  specimenId: 'ecoli',

  // Screen fade used when switching worlds or quick-travelling.
  fading: false,
  travel: (change) => {
    if (get().fading) return
    set({ fading: true })
    setTimeout(() => {
      change()
      // Give the new world a moment to draw before fading back in.
      setTimeout(() => set({ fading: false }), 120)
    }, FADE_MS)
  },

  enterSpecimen: (id) =>
    get().travel(() => set({ world: 'specimen', specimenId: id, selectedId: null, hoveredId: null, nearStationId: null })),

  // Return to the lab, standing in front of a station.
  goToStation: (stationId) =>
    get().travel(() =>
      set({ world: 'lab', selectedId: null, hoveredId: null, pxPerMicron: 0, hasWalked: true, spawnRequest: { stationId, key: Date.now() } }),
    ),
  spawnRequest: null,

  // Lab: the station the player is standing close enough to use.
  nearStationId: null,
  setNearStation: (id) => set({ nearStationId: id }),
  hasWalked: false,

  // Specimen view: the organism the user tapped, and the one under the mouse.
  selectedId: null,
  hoveredId: null,
  select: (id) => set({ selectedId: id, hasInteracted: true }),
  hover: (id) => set({ hoveredId: id }),
  hasInteracted: false,

  // Rendering status, used by the loading screen and fallbacks.
  sceneReady: false,
  sceneFailed: false,
  setSceneReady: () => set({ sceneReady: true }),
  setSceneFailed: () => set({ sceneFailed: true }),

  // 'high' or 'low'. Drops to 'low' if the device can't keep a smooth frame rate.
  quality: 'high',
  setQuality: (quality) => set({ quality }),

  // How many screen pixels one micrometre covers right now (drives the scale bar).
  pxPerMicron: 0,

  // Short message shown at the bottom of the screen.
  toast: null,
  showToast: (text) => set({ toast: { text, key: Date.now() } }),
}))
