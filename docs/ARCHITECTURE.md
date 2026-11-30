# MicroWorld architecture

MicroWorld is a single-page web app. React draws the interface, Three.js draws the 3D
scene, and Vite bundles both for the browser.

## The big picture

The screen has two layers:

```
┌──────────────────────────────────────────┐
│  HTML interface (React DOM)              │  nav, joystick, prompts, cards, scale bar
│  ┌────────────────────────────────────┐  │
│  │  3D canvas (React Three Fiber)     │  │  one world at a time:
│  │    LabWorld       (1 unit = 1 m)   │  │   - the walkable laboratory
│  │    SpecimenWorld  (1 unit = 1 µm)  │  │   - the microscopic view of one organism
│  └────────────────────────────────────┘  │
└──────────────────────────────────────────┘
              ▲                ▲
              └── shared store ┘   (zustand: src/state/store.js)
```

- **The 3D canvas** fills the screen. It shows one world at a time; `store.world`
  decides which. Switching fades to black, swaps the world inside the same canvas, and
  fades back in.
- **The HTML interface** floats on top. Panels are normal HTML, so text stays sharp,
  accessible and easy to style. They sit at the screen edges so they don't cover the scene.
- **The shared store** connects the two. When the scientist walks up to a station, the 3D
  code sets `nearStationId`; the prompt reads it and appears. Neither side needs to know
  how the other works.
- **Fast-changing values** (joystick position, player position) live in plain objects
  (`src/input/controls.js`, `src/scene/lab/playerState.js`), not React state. They
  change every frame, and nothing needs to re-render when they do.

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
  main.jsx              Starts React
  App.jsx               Screen layout: canvas + interface + loading/fallback
  state/store.js        Shared state (world, stations, selection, quality, scale)
  input/controls.js     Joystick + keyboard input
  data/                 Facts and settings, separate from code that draws things
    stations.js         The six lab stations and the stage that opens each
    organisms.js        Scientific information for each organism
  scene/
    Scene.jsx           The <Canvas>; switches worlds; performance monitor
    lab/                The walkable lab (metres)
      layout.js         Floor plan: room, station positions, collision boxes
      LabWorld.jsx      Assembles the lab
      Room.jsx          Walls, floor, ceiling, sign, door, benches, shelves
      stations/         One component per station + floor markers + name plates
      props/            Reusable furniture and glassware
      Scientist.jsx     Character model
      Player.jsx        Movement, walk animation, nearby-station detection
      FollowCamera.jsx  Third-person camera
      collision.js      Collision maths
      textures.js       Signs and surfaces drawn with the canvas API
      MergeStatic.jsx   Merges static meshes to reduce draw calls
    specimen/           The microscopic view (micrometres), from Stages 1–2
      SpecimenWorld.jsx, Specimens.jsx, CameraRig.jsx, ScaleTracker.jsx, ...
    materials/rimGlow.js  Shared glowing-outline shader
  organisms/            One procedural 3D model per organism
  ui/                   HTML interface components
  styles/global.css     Design tokens and layout (mobile first)
tests/                  Browser tests (Playwright), run before every deploy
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

**Performance on phones.**
- The 3D code loads as a separate file after the page appears (`React.lazy`).
- Furniture that never moves is merged into a few meshes (`MergeStatic`), cutting the
  lab's draw calls from ~240 to ~100.
- Collisions use simple box maths instead of a physics engine (which would add ~1 MB).
- Pixel density is capped at 2×, and drops to 1× if the frame rate falls
  (`PerformanceMonitor`), along with fewer particles and background organisms.
- No real-time shadows or post-processing. Soft shadow patches sit under furniture,
  and a cheap rim-glow shader gives organisms their "lit from within" look.
- Repeated small parts (ribosomes) are drawn with one instanced mesh.

**Fallbacks.** If WebGL is missing, the GPU resets, or the scene throws an error, the app
shows a readable message instead of a blank screen.

## Build stages

| Stage | Delivers | Status |
|---|---|---|
| 1 | Foundation and visual environment | Done |
| 2 | First interactive microorganism (*E. coli*) | Done |
| 3 | Walkable MicroWorld laboratory, third-person character, stations | Done |
| 4 | Microscope station: bright-field and dark-field, focus, objectives, slides | Next |
| 5 | More organisms, full info panels with references, library, sound | Planned |
| 6 | Tappable structure labels | Planned |
| 7 | Binary fission animation | Planned |
| 8 | Discovery Wall: history, scientists, portraits | Planned |
| 9 | Identification quiz and discovery journal | Planned |
| 10 | Mobile optimisation and final device testing | Planned |

Notes for each stage: [DEVELOPMENT.md](DEVELOPMENT.md).
