# Development log

Notes for each build stage: what was built, the files that matter, how to test it,
and what's still missing. Architecture overview: [ARCHITECTURE.md](ARCHITECTURE.md).

---

## Stage 1: Foundation and visual environment

### What was built
- A full-screen 3D view with a dark, microscope-like backdrop, depth fog, a faint
  measuring grid (graticule) below, and slowly drifting particles.
- Soft lighting: a warm key light, a teal rim light from behind, and a reflection
  environment generated in code (no image downloads).
- Camera controls for touch and mouse, with smooth eased movement.
- A live scale bar. Because 1 scene unit = 1 µm, it shows true sizes as you zoom.
- Navigation for the five sections. Sections that aren't built yet say which
  stage delivers them.
- A loading screen, and fallback messages if WebGL is unsupported, the GPU resets,
  or the scene crashes.
- Automatic quality reduction on slow devices.
- Automatic deployment to GitHub Pages on every push to `main`.

### Important files
| File | Role |
|---|---|
| `src/App.jsx` | Lays out the screen: 3D view underneath, interface on top |
| `src/state/store.js` | Shared state both layers read and write |
| `src/scene/Scene.jsx` | Creates the `<Canvas>` (the WebGL drawing surface) |
| `src/scene/Lighting.jsx` | Lights and reflections |
| `src/scene/LabEnvironment.jsx` | Grid and particles |
| `src/scene/CameraRig.jsx` | Camera controls and camera moves |
| `src/scene/ScaleTracker.jsx` + `src/ui/ScaleBar.jsx` | Scale bar |
| `src/ui/NavBar.jsx` | Section navigation |
| `src/styles/global.css` | All styling; phone layout first, desktop changes at 900 px |
| `.github/workflows/deploy.yml` | Builds and publishes the site |

### Concepts introduced
- **React Three Fiber** turns Three.js objects into React components:
  `<mesh>`, `<directionalLight>` and so on.
- **`useFrame`** runs a function every frame (about 60 times a second). It drives
  all animation.
- **Code splitting:** `React.lazy(() => import('./scene/Scene.jsx'))` puts the 3D
  code in a separate file that downloads after the page appears.

---

## Stage 2: First interactive microorganism

### What was built
- A procedural model of ***Escherichia coli***, built at roughly real size
  (~2.1 µm long, ~0.84 µm wide), with the structures it actually has:
  - translucent cell envelope with a glowing outline
  - cytoplasm with a few hundred ribosomes
  - a coiled nucleoid (the chromosome)
  - six helical flagella that rotate, trailing behind the cell
  - fimbriae: short, thin fibres over the surface
- Tap or click to select it. The outline brightens, the camera glides in, and an
  information card opens: a bottom sheet on phones, a side panel on desktop. The camera
  slides the cell into the space the card leaves free.
- Tap empty space, the × button or press Escape to close.
- Dragging to rotate never counts as a tap.
- Distant, simplified *E. coli* cells drift in the fog for depth. They are not selectable.
- A first-visit hint, which doubles as a button for keyboard and screen-reader users.
- Every model states that it is an educational representation, not a microscopy image.

### Important files
| File | Role |
|---|---|
| `src/data/organisms.js` | Scientific facts and model notes. Facts are kept apart from drawing code |
| `src/organisms/EColi.jsx` | The E. coli model |
| `src/organisms/geometry.js` | Shape helpers: seeded randomness, capsule sampling, helix and coil curves |
| `src/organisms/dimensions.js` | Model sizes in µm |
| `src/scene/materials/rimGlow.js` | A small custom shader for the glowing outline |
| `src/scene/Specimens.jsx` | Places the interactive cell and the background cells |
| `src/scene/views.js` | Camera positions for overview and close-up |
| `src/ui/SelectionCard.jsx` | The information card |
| `src/ui/Hint.jsx` | First-visit hint |

### Concepts introduced
- **Procedural geometry:** shapes generated from maths. A flagellum is a
  `TubeGeometry` swept along a helix; the nucleoid is a tube along a random,
  smoothed path confined to the cell centre.
- **Seeded randomness:** the same seed gives the same "random" layout on every visit.
- **Instancing:** 320 ribosomes drawn in a single GPU call (`instancedMesh`).
- **Hit areas:** an invisible, slightly larger capsule catches taps, so the thin
  cell is easy to hit on a phone.
- **Shaders:** `rimGlow.js` is a tiny GPU program that brightens surfaces seen edge-on.

### How to test
On your iPhone, open the GitHub Pages link (see the README).
1. The loading screen should fade into a dark lab with a bacterium in the middle.
2. Drag to rotate and pinch to zoom. The scale bar should change as you zoom.
3. Tap the bacterium. The camera moves in and the card slides up with *Escherichia coli*.
4. Scroll inside the card to reach "Educational representation".
5. Tap empty space or × to close. The camera returns.
6. Tap **Library**, **Structures**, **Growth** or **Quiz**. A message says which stage
   delivers it.

### Limitations
- Only one organism so far. The other groups (viruses, fungi, protozoa, algae) start in Stage 3.
- The card is a short summary. The full profile (classification, reproduction,
  facts, references) is Stage 3.
- Structures are visible but not yet labelled or selectable (Stage 4).
- The flagella spin as rigid helices. Real flagella also bundle together while the
  cell swims and spread apart when it tumbles; the model doesn't show this.
- Not yet tested on a physical iPhone, only in an emulated iPhone viewport.
  Please report anything that feels slow or hard to tap.
