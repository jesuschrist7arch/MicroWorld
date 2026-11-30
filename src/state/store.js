import { create } from 'zustand'

// One shared store for state that both the 3D scene and the HTML interface
// need to read. Components subscribe to the slices they use, e.g.
//   const mode = useStore((s) => s.mode)
export const useStore = create((set) => ({
  // Which section of the app is active (see data/navigation.js).
  mode: 'explore',
  setMode: (mode) => set({ mode }),

  // Selection: the organism the user tapped, and the one under the mouse.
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
