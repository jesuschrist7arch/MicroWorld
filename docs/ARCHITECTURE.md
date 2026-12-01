# MicroWorld architecture

MicroWorld is a single-page web app. React draws the interface, Three.js draws the 3D
scene, and Vite bundles both for the browser.

## The big picture

The screen has two layers:

```
┌──────────────────────────────────────────────┐
│  HTML interface (React DOM)                  │  nav, joystick, panels, quiz, journal
│  ┌────────────────────────────────────────┐  │
│  │  3D canvas (React Three Fiber)         │  │  one world at a time:
│  │    LabWorld        1 unit = 1 m        │  │   the walkable laboratory
│  │    SpecimenWorld   1 unit ≈ 1 µm       │  │   one organism's magnified 3D model
│  │    MicroscopeWorld (2D shader, in µm)  │  │   the view down the eyepiece
│  │    GrowthWorld     1 unit = 1 µm       │  │   binary fission in the incubator
│  └────────────────────────────────────────┘  │
└──────────────────────────────────────────────┘
          ▲                    ▲
          └── shared store ────┘   (zustand: src/state/store.js)
```

- **One canvas, one world at a time.** `store.world` picks the world. Switching fades to black,
  swaps the contents of the same canvas and fades back in. Re-creating the WebGL canvas
  would be slow and can fail on phones.
- **The HTML interface** floats on top. Panels are normal HTML, so text stays sharp and
  accessible. Panels sit at the side on wide screens and phones held sideways, and at the
  bottom on phones held upright (`src/ui/microscope/layout.js` holds the shared rule).
- **The shared store** connects the two layers: which world, nearby station, selection,
  microscope settings, quiz, progress.
- **Fast-changing values** (joystick, player position, slide position, animation time)
  live in plain objects outside React, so nothing re-renders 60 times a second.
- **Full-screen panels** (library, Discovery Wall, journal) are `store.panel`.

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
  main.jsx, App.jsx       Start-up; screen layout per world
  state/store.js          Shared state, world switching, quiz flow, saved progress
  input/controls.js       Joystick + keyboard input
  audio/sound.js          Web Audio engine: ambiences, footsteps, organism soundscapes
  data/                   Science and settings, separate from drawing code
    organisms.js          Profiles and references for all six organisms
    structures.js         Labelled structures for each organism
    slides.js, optics.js  Microscope slides; objectives, field of view, resolution, blur
    fission.js            Binary fission stages
    history.js            Discovery Wall timeline
    quiz.js, objectives.js  Quiz rounds; journal goals
    stations.js           The six lab stations
  organisms/              One procedural 3D model per organism
    registry.js           Magnification and pose per model (3D side)
    available.js          Which organisms have models (interface side, no 3D code)
    anchors.js, layouts.js, parts.js  Label positions, shared layouts, highlighting
  scene/
    Scene.jsx             The canvas; picks the world; shared reflections; quality
    SharedEnvironment.jsx Reflection map, created once
    lab/                  The walkable lab: layout, room, stations, props, player, camera
    specimen/             The 3D model view: camera, labels, scale
    microscope/           Eyepiece shader and its world
    growth/               Binary fission
    materials/rimGlow.js  Glowing-outline shader
  ui/                     HTML interface: panels, prompts, quiz, journal, library, history
  styles/global.css       Design tokens and layout (phone first, side panels when wide)
tests/                    Browser tests (Playwright), run before every deploy
public/portraits/         Where public-domain portraits go (see README there)
```

## Decisions worth knowing

**Two worlds, two scales.** In the specimen view 1 unit = 1 micrometre (µm), so an
*E. coli* cell is about 2 units long and the scale bar is honest. In the lab 1 unit = 1 metre.
They're separate scenes rather than one giant one: the sizes differ by a factor of a
million, which would cause rendering precision problems, and drawing only one world at a
time keeps phones fast.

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

**Performance on phones.** Measured draw calls per frame: lab ~105, specimen views
35–90, microscope 1, growth 9. GPU memory stays flat when moving between worlds.
- The 3D code loads as a separate file after the page appears (`React.lazy`).
- Furniture that never moves is merged into a few meshes (`MergeStatic`), cutting the
  lab's draw calls from ~240 to ~100.
- Collisions use simple box maths instead of a physics engine (which would add ~1 MB).
- Pixel density is capped at 2×, and drops to 1× if the frame rate falls
  (`PerformanceMonitor`), along with fewer particles, background organisms and cilia.
  Users can also choose Low graphics in the Lab Journal.
- The microscope is a single full-screen shader: one draw call however many cells are visible.
- Static furniture is merged; repeated parts (ribosomes, cilia, ceiling lights) are instanced.
- Shared geometry, materials and textures are cached and reused across visits.
- No real-time shadows or post-processing. Soft shadow patches sit under furniture,
  and a cheap rim-glow shader gives organisms their "lit from within" look.
- Repeated small parts (ribosomes) are drawn with one instanced mesh.

**Fallbacks.** If WebGL is missing, the GPU resets, or the scene throws an error, the app
shows a readable message instead of a blank screen.

## Build stages

All ten stages are complete: see the [development log](DEVELOPMENT.md).

Notes for each stage: [DEVELOPMENT.md](DEVELOPMENT.md).
