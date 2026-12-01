import { create } from 'zustand'
import { SLIDES } from '../data/slides.js'
import { whoosh } from '../audio/sound.js'
import { seekFission } from '../scene/growth/fissionState.js'
import { buildQuiz } from '../data/quiz.js'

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
function readQuality() {
  try {
    return localStorage.getItem('microworld-quality') === 'low' ? 'low' : 'high'
  } catch {
    return 'high'
  }
}

const EMPTY_PROGRESS = { observed: {}, history: {}, flags: {}, quizBest: 0 }
const initialProgress = { ...EMPTY_PROGRESS, ...loadProgress() }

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
      get().markProgress('model')
    })
  },
  specimenReturn: 'lab',

  // Back button: from the microscope to the lab, from a 3D model to wherever you came from.
  goBack: () => {
    const { world, specimenReturn } = get()
    if (world === 'microscope' && get().quiz) {
      get().goToStation('quiz')
    } else if (world === 'specimen' && specimenReturn === 'microscope') {
      get().travel(() => set({ world: 'microscope', selectedId: null, hoveredId: null, pxPerMicron: 0 }))
    } else {
      get().goToStation({ microscope: 'microscope', growth: 'incubator' }[world] ?? 'specimen')
    }
  },

  // Return to the lab, standing in front of a station.
  goToStation: (stationId) =>
    get().travel(() =>
      set({ world: 'lab', quiz: null, selectedId: null, hoveredId: null, pxPerMicron: 0, hasWalked: true, spawnRequest: { stationId, key: Date.now() } }),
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

  // Record that a journal goal happened (see data/objectives.js).
  markProgress: (flag) => {
    if (get().progress.flags?.[flag]) return
    const progress = { ...get().progress, flags: { ...get().progress.flags, [flag]: true } }
    set({ progress })
    saveProgress(progress)
  },
  resetProgress: () => {
    set({ progress: { ...EMPTY_PROGRESS } })
    saveProgress(EMPTY_PROGRESS)
  },

  // Identification quiz (Stage 9): unlabelled slides in the microscope.
  quiz: null,
  startQuiz: () =>
    get().travel(() => {
      set({ world: 'microscope', nearStationId: null, panel: null, quiz: { questions: buildQuiz(), index: 0, answers: [], revealed: false, done: false } })
      get().showQuizQuestion()
    }),
  // Set the microscope up for the current question: focused, at a sensible magnification.
  showQuizQuestion: () => {
    const { quiz, microscope } = get()
    const q = quiz.questions[quiz.index]
    const focalPlane = randomFocalPlane()
    set({ microscope: { ...microscope, objective: q.objective, dark: q.dark, zoom: 1, focalPlane, focus: focalPlane } })
  },
  answerQuiz: (choice) => {
    const { quiz } = get()
    if (quiz.revealed) return
    const q = quiz.questions[quiz.index]
    set({ quiz: { ...quiz, revealed: true, answers: [...quiz.answers, choice === q.correct] } })
    if (q.organismId) get().markObserved(q.organismId)
  },
  nextQuizQuestion: () => {
    const { quiz } = get()
    if (quiz.index + 1 >= quiz.questions.length) {
      const score = quiz.answers.filter(Boolean).length
      set({ quiz: { ...quiz, done: true } })
      if (score > (get().progress.quizBest ?? 0)) {
        const progress = { ...get().progress, quizBest: score }
        set({ progress })
        saveProgress(progress)
      }
      return
    }
    set({ quiz: { ...quiz, index: quiz.index + 1, revealed: false } })
    get().showQuizQuestion()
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
  setStructure: (id) => {
    set({ structureId: id })
    if (id) get().markProgress('structure')
  },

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

  // 'high' or 'low'. Drops to 'low' automatically if the device can't keep a smooth
  // frame rate. A choice made in the journal is remembered.
  quality: readQuality(),
  setQuality: (quality, { auto = false } = {}) => {
    set({ quality })
    if (!auto) {
      try {
        localStorage.setItem('microworld-quality', quality)
      } catch {
        // not remembered
      }
    }
  },

  // How many screen pixels one micrometre covers right now (drives the scale bar).
  pxPerMicron: 0,

  // Short message shown at the bottom of the screen.
  toast: null,
  showToast: (text) => set({ toast: { text, key: Date.now() } }),
}))
