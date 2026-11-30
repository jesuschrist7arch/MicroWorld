# MicroWorld architecture

MicroWorld is a single-page web app. React draws the interface, Three.js draws the 3D
scene, and Vite bundles both for the browser.

## The big picture

The screen has two layers:

```
┌──────────────────────────────────────────┐
│  HTML interface (React DOM)              │  nav, panels, scale bar, toasts
│  ┌────────────────────────────────────┐  │
│  │  3D canvas (React Three Fiber)     │  │  organisms, lights, particles
│  └────────────────────────────────────┘  │
└──────────────────────────────────────────┘
              ▲                ▲
              └── shared store ┘   (zustand: src/state/store.js)
```

- **The 3D canvas** fills the screen. It is the main attraction.
- **The HTML interface** floats on top. Panels are normal HTML, so text stays sharp,
  accessible and easy to style. They sit at the screen edges so they don't cover the organisms.
- **The shared store** connects the two. When you tap a bacterium, the 3D code calls
  `select('ecoli')`; the info panel reads `selectedId` from the same store and appears.
  Neither side needs to know about the other.

## Key libraries

| Library | Why |
|---|---|
| `react` | Interface components |
| `three` | The 3D engine (WebGL) |
| `@react-three/fiber` (R3F) | Lets us write Three.js scenes as React components |
| `@react-three/drei` | Ready-made R3F helpers: camera controls, particles, grid, environment lighting |
| `zustand` | Tiny shared store; works inside and outside the canvas |
| `vite` | Dev server and production build |

## Folders

```
src/
  main.jsx            Starts React
  App.jsx             Screen layout: canvas + interface + loading/fallback
  state/store.js      Shared state (mode, selection, quality, scale)
  data/               Facts and settings, separate from code that draws things
    navigation.js     The five sections and which stage delivers each
    organisms.js      Scientific information for each organism   (Stage 2+)
  scene/              Everything inside the 3D canvas
    Scene.jsx         The <Canvas>, fog, performance monitor
    Lighting.jsx      Lights and reflection environment
    LabEnvironment.jsx  Measuring grid and floating particles
    CameraRig.jsx     Touch/mouse camera controls and smooth camera moves
    ScaleTracker.jsx  Measures µm-per-pixel for the scale bar
    Specimens.jsx     Places organisms in the scene
    views.js          Camera positions for each view
  organisms/          One procedural 3D model per organism  (Stage 2+)
  ui/                 HTML interface components
  styles/global.css   Design tokens and layout (mobile first)
  utils/webgl.js      WebGL support check
```

## Decisions worth knowing

**1 scene unit = 1 micrometre (µm).** Models are built at roughly real size, so an
*E. coli* cell is about 2 units long. This keeps organisms comparable and makes the
on-screen scale bar honest.

**Science lives in `data/`, not in components.** Facts, names and sources sit in plain
JavaScript objects. The 3D models and panels read from them. This makes facts easy to
review and correct in one place, and the quiz (Stage 6) can reuse the same data.

**Procedural models.** Organisms are generated from code (capsules, tubes, instanced
spheres) instead of loaded 3D files. They load instantly, stay small, and each model is
built from the structures that organism actually has. A seeded random generator keeps
each model identical between visits.

**Educational representations.** Colours are artificial (most microbes are nearly
colourless under a light microscope without staining). Shapes and proportions are
approximate. The interface says so wherever a model appears.

**Performance on phones.**
- The 3D code loads as a separate file after the page appears (`React.lazy`).
- Pixel density is capped at 2×, and drops to 1× if the frame rate falls
  (`PerformanceMonitor`), along with fewer particles and background organisms.
- No real-time shadows or post-processing. A cheap rim-glow shader gives the
  "lit from within" look instead.
- Repeated small parts (ribosomes) are drawn with one instanced mesh.

**Fallbacks.** If WebGL is missing, the GPU resets, or the scene throws an error, the app
shows a readable message instead of a blank screen.

## Build stages

| Stage | Delivers | Status |
|---|---|---|
| 1 | Foundation and visual environment | Done |
| 2 | First interactive microorganism (*E. coli*) | In progress |
| 3 | Microbe information panels and library | Planned |
| 4 | Structure inspection with labels | Planned |
| 5 | Growth and reproduction (binary fission) | Planned |
| 6 | Identification quiz | Planned |
| 7 | Mobile optimisation and final testing | Planned |

Notes for each stage: [DEVELOPMENT.md](DEVELOPMENT.md).
