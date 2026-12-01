import { create } from 'zustand'
import { SLIDES } from '../data/slides.js'
import { whoosh } from '../audio/sound.js'
import { seekFission } from '../scene/growth/fissionState.js'

const SLIDE_ORGANISM = Object.fromEntries(SLIDES.map((s) => [s.id, s.organismId]))

const FADE_MS = 380
const SAVE_KEY = 'microworld-progress-v1'

// Progress is kept in this browser only (localStorage). It can be unavailable,
// e.g. in private browsing, so every access is guarded.
function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem(SAVE_KEY)) ?? {}
  } catch {
    return {}
  }
}
function saveProgress(progress) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(progress))
  } catch {
    // Not saved; the app still works.
  }
}
const initialProgress = { observed: {}, history: {}, ...loadProgress() }

// Somewhere 12–40 µm above or below where the focus knob starts.
const randomFocalPlane = () => (Math.random() < 0.5 ? -1 : 1) * (12 + Math.random() * 28)

// One shared store for state that both the 3D scene and the HTML interface
// need to read. Components subscribe to the slices they use, e.g.
//   const world = useStore((s) => s.world)
export const useStore = create((set, get) => ({
  // Which world is on screen:
  //   'lab'      — the walkable laboratory (1 unit = 1 metre)
  //   'specimen'   — the magnified 3D model of one organism (1 unit = 1 µm)
  //   'microscope' — looking down the microscope's eyepiece
  world: 'lab',
  specimenId: 'ecoli',

  // Screen fade used when switching worlds or quick-travelling.
  fading: false,
  travel: (change) => {
    if (get().fading) return
    set({ fading: true })
    whoosh()
    setTimeout(() => {
      change()
      // Give the new world a moment to draw before fading back in.
      setTimeout(() => set({ fading: false }), 120)
    }, FADE_MS)
  },

  // Microscope settings chosen in the interface. The slide's true focal plane is
  // random each time a slide is loaded, so the user has to focus it themselves.
  microscope: { slideId: 'ecoli-gram', objective: 0, dark: false, focus: 0, zoom: 1, focalPlane: 22 },
  setMicroscope: (patch) => set((s) => ({ microscope: { ...s.microscope, ...patch } })),
  loadSlide: (slideId) => {
    set((s) => ({ microscope: { ...s.microscope, slideId, focalPlane: randomFocalPlane() } }))
    get().markObserved(SLIDE_ORGANISM[slideId])
  },
  enterMicroscope: (slideId) =>
    get().travel(() => {
      set((s) => ({
        world: 'microscope',
        nearStationId: null,
        panel: null,
        microscope: { ...s.microscope, slideId: slideId ?? s.microscope.slideId, focalPlane: randomFocalPlane() },
      }))
      get().markObserved(SLIDE_ORGANISM[get().microscope.slideId])
    }),

  // Incubator: the binary fission animation.
  growth: { playing: true, speed: 1 },
  setGrowth: (patch) => set((s) => ({ growth: { ...s.growth, ...patch } })),
  enterGrowth: () =>
    get().travel(() => {
      seekFission(0)
      set({ world: 'growth', nearStationId: null, panel: null, growth: { ...get().growth, playing: true } })
    }),

  // Open an organism's 3D model. Remembers where you came from for the Back button.
  enterSpecimen: (id) => {
    const from = get().world === 'microscope' ? 'microscope' : 'lab'
    get().travel(() => {
      set({ world: 'specimen', specimenId: id, specimenReturn: from, selectedId: null, hoveredId: null, structureMode: false, structureId: null, nearStationId: null, panel: null })
      get().markObserved(id)
    })
  },
  specimenReturn: 'lab',

  // Back button: from the microscope to the lab, from a 3D model to wherever you came from.
  goBack: () => {
    const { world, specimenReturn } = get()
    if (world === 'specimen' && specimenReturn === 'microscope') {
      get().travel(() => set({ world: 'microscope', selectedId: null, hoveredId: null, pxPerMicron: 0 }))
    } else {
      get().goToStation({ microscope: 'microscope', growth: 'incubator' }[world] ?? 'specimen')
    }
  },

  // Return to the lab, standing in front of a station.
  goToStation: (stationId) =>
    get().travel(() =>
      set({ world: 'lab', selectedId: null, hoveredId: null, pxPerMicron: 0, hasWalked: true, spawnRequest: { stationId, key: Date.now() } }),
    ),
  spawnRequest: null,

  // Full-screen panels over the lab: null or { type: 'library', organismId }.
  panel: null,
  openPanel: (type, data = {}) => set({ panel: { type, ...data } }),
  closePanel: () => set({ panel: null }),

  // Discoveries, saved on this device.
  progress: initialProgress,
  markObserved: (id) => {
    if (!id || get().progress.observed[id]) return
    const progress = { ...get().progress, observed: { ...get().progress.observed, [id]: true } }
    set({ progress })
    saveProgress(progress)
  },

  markHistoryRead: (id) => {
    const history = get().progress.history ?? {}
    if (history[id]) return
    const progress = { ...get().progress, history: { ...history, [id]: true } }
    set({ progress })
    saveProgress(progress)
  },

  // Specimen view: structure labels (Stage 6). Showing them closes the profile card.
  structureMode: false,
  structureId: null,
  setStructureMode: (on) => set({ structureMode: on, structureId: null, ...(on ? { selectedId: null, hasInteracted: true } : {}) }),
  setStructure: (id) => set({ structureId: id }),

  // Lab: the station the player is standing close enough to use.
  nearStationId: null,
  setNearStation: (id) => set({ nearStationId: id }),
  hasWalked: false,

  // Specimen view: the organism the user tapped, and the one under the mouse.
  selectedId: null,
  hoveredId: null,
  select: (id) => set({ selectedId: id, hasInteracted: true, ...(id ? { structureMode: false, structureId: null } : {}) }),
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
