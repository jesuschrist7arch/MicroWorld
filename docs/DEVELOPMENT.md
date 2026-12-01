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

---

## Stage 3: The walkable MicroWorld laboratory

### What was built
- **A 14 × 12 m laboratory** you explore as a scientist character, seen from behind
  (third person). It's built entirely from code: walls with a teal MicroWorld stripe,
  tiled resin floor, ceiling light panels, black-topped lab benches, shelving, a fume
  hood, glassware, an entrance with a Biosafety Level 1 door plaque, and an
  illuminated **MICRO WORLD** sign facing the door.
- **Six stations** placed around the room, each with a name plate and a glowing floor ring
  that pulses when you're close enough to use it:
  | Station | Where | Status |
  |---|---|---|
  | Specimen Station | Centre, on a branded floor ring | **Working:** opens the *E. coli* view |
  | Microscope | Bench on the east wall | Stage 4 |
  | Microbe Library | Terminal, north-west | Stage 5 |
  | Incubator (growth) | North-east, set to 37 °C | Stage 7 |
  | Discovery Wall (history) | West wall | Stage 8 |
  | Identification Quiz | Terminal, south-east | Stage 9 |
- **Controls**
  - Phone: a floating joystick (put your left thumb down anywhere in the lower-left
    corner), drag with your right thumb to look, pinch to zoom. Both thumbs work together.
  - Desktop: WASD or arrow keys, Shift to run, drag to look, scroll to zoom, E to use a station.
- **Camera:** follows smoothly, orbits around the character, and pulls in when a wall or
  tall furniture gets in the way, so it never ends up inside a wall.
- **Collisions:** walls and furniture block the scientist, who slides along them instead
  of sticking.
- **Station prompt:** walk up to a station and a "View specimen" / "Use microscope" button
  appears. Unbuilt stations say which stage opens them.
- **Quick travel:** the navigation bar now lists the six stations. Tapping one fades to
  black and places you in front of it.
- **The existing E. coli view is unchanged.** It now opens from the Specimen Station,
  with a "Back to lab" button that returns you to where you stood.
- **Automated tests** (`tests/`) run in a real browser at desktop and iPhone sizes
  before every deploy. A failing test stops the deploy.

### What changed from Stage 2, and why
| Change | Why |
|---|---|
| The microscopic scene moved to `src/scene/specimen/` (same code) | The app now has two worlds at very different scales: metres in the lab, micrometres in the specimen view. Each world has its own folder |
| One canvas shows one world at a time | Re-creating the WebGL canvas is slow and can fail on phones; swapping its contents is quick |
| Navigation: 5 sections → 6 lab stations | Sections became places in the lab, plus the new Microscope and History. "Cell Structures" (Stage 6) will live inside the specimen view |
| Navigation on desktop moved from the top to the bottom | Six items no longer fitted beside the logo at the top. The bottom works like a game hotbar |
| Messages (toasts) moved to the top of the screen | They overlapped the station prompt |

### Important files
| File | Role |
|---|---|
| `src/scene/Scene.jsx` | The canvas; switches between `LabWorld` and `SpecimenWorld` |
| `src/scene/lab/layout.js` | **Floor plan:** room size, station positions, collision boxes. Start here to move things |
| `src/scene/lab/LabWorld.jsx` | Puts the lab together |
| `src/scene/lab/Room.jsx` | Walls, floor, ceiling, sign, door, benches, shelves |
| `src/scene/lab/stations/` | One component per station, plus floor markers and name plates |
| `src/scene/lab/props/` | Reusable furniture: bench, microscope, glassware, shelves, fume hood |
| `src/scene/lab/Scientist.jsx` | The character model |
| `src/scene/lab/Player.jsx` | Movement, walk animation, "which station am I near?" |
| `src/scene/lab/FollowCamera.jsx` | Third-person camera: orbit, zoom, wall avoidance |
| `src/scene/lab/collision.js` | Collision maths (circle vs box, ray vs box) |
| `src/scene/lab/textures.js` | Signs, labels, posters and floor tiles drawn with the canvas API |
| `src/scene/lab/MergeStatic.jsx` | Merges furniture that never moves into a few meshes, for speed |
| `src/input/controls.js` | Shared input state from the joystick and keyboard |
| `src/ui/Joystick.jsx`, `InteractPrompt.jsx`, `Fader.jsx`, `LabHint.jsx` | Lab interface |
| `src/data/stations.js` | Station names, actions and the stage that opens each |
| `tests/` and `playwright.config.js` | Automated browser tests |

### Concepts introduced
- **Camera-relative movement:** pushing "forward" moves the character away from the camera,
  whichever way the camera faces. The joystick's x/y is rotated by the camera's angle.
- **Smoothing with `1 - exp(-dt × rate)`:** each frame, values move a fraction of the way to
  their target. The result looks the same at 30 or 120 frames per second.
- **Collision without a physics engine:** the character is a circle on the floor and furniture
  is boxes. If the circle overlaps a box, it's pushed out the shortest way.
- **Draw calls:** each separate mesh costs a CPU→GPU round trip per frame. Merging static
  furniture cut the lab from about 240 draw calls to about 100.
- **Canvas textures:** text and signs are drawn on an invisible 2D canvas and used as an
  image on a 3D surface, so no image files are downloaded.

### Performance (measured in a headless browser)
| | Draw calls | Triangles |
|---|---|---|
| Lab | ~100 | ~75,000 |
| Specimen view | ~45 | ~56,000 |
- Main download unchanged (~75 KB compressed). The 3D code grew from ~279 KB to ~290 KB compressed.
- No real-time shadows: soft shadow patches sit under furniture and the character instead.
- No GPU memory growth after repeated trips between the lab and the specimen view.

### How to test (on your iPhone)
1. Open the site. You should be standing near the entrance, facing the MICRO WORLD sign.
2. Put your left thumb in the lower-left corner and push up. The scientist walks forward.
   Push further to walk faster.
3. Drag with your right thumb to look around. Try walking and looking at the same time.
4. Pinch to zoom the camera in and out.
5. Walk into a wall or bench. You should slide along it, not pass through.
6. Follow the dashed line to the glowing column. When the floor ring brightens, tap
   **View specimen**.
7. Check the E. coli view works as before, then tap **Back to lab**.
8. Tap each item in the bottom bar to jump to that station. Unbuilt ones say when they open.

### Limitations
- **Not yet tested on a real iPhone.** Joystick feel, frame rate and text size need your check.
- The camera doesn't turn by itself to follow the direction you walk. You turn it with
  your right thumb. Some players prefer auto-turning, so tell me if you do.
- The character has no face and a simple walk cycle. There's no idle animation beyond breathing.
- Glass objects that were merged can draw in the wrong order from some angles, because
  transparent objects are usually sorted one by one. It's subtle, but it's there.
- No sound yet (planned for Stage 5).
- The stations other than the Specimen Station are placeholders.

---

## Stage 4: The microscope station

### What was built
- Walk to the microscope bench and tap **Use microscope** to look down the eyepiece.
- **Six prepared slides**, one per organism:
  | Slide | Preparation | What you see |
  |---|---|---|
  | *Escherichia coli* | Gram stain | Pink rods (Gram-negative) |
  | *Staphylococcus aureus* | Gram stain | Purple grape-like clusters (Gram-positive) |
  | *Saccharomyces cerevisiae* | Wet mount, unstained | Pale oval cells, some budding |
  | *Paramecium caudatum* | Wet mount, live | Large swimming ciliates |
  | *Chlamydomonas reinhardtii* | Wet mount, live | Green cells with two beating flagella |
  | Bacteriophage T4 | Phage suspension | Nothing, because viruses are below the resolution limit |
- **Four objective lenses** with the standard colour bands (4× red, 10× yellow, 40× blue,
  100× white, oil immersion). Total magnification = objective × 10× eyepiece.
- **Bright-field and dark-field** illumination, with a smooth switch between them.
- **Coarse and fine focus** with a sharpness indicator. Each slide loads out of focus at a
  random depth, so you have to find the focal plane yourself.
- **Digital zoom** (1×, 2×, 4×), which enlarges the image without adding detail.
- Drag to move the slide; the mouse wheel turns the fine focus.
- A live readout of magnification, field of view and resolution, plus a true scale bar.
- **Open 3D model** jumps from a slide to the organism's 3D model, with "Back to microscope".

### The science behind the simulation
The view isn't a picture. It's computed from real optics (`src/data/optics.js`):
- **Field of view** = field number (18 mm) ÷ objective magnification: 4.5 mm at 4×,
  1.8 mm at 10×, 450 µm at 40×, 180 µm at 100×.
- **Resolution** = wavelength ÷ (2 × numerical aperture): about 2.75 µm at 4×, down to
  about 0.22 µm with the 100× oil objective.
- **Depth of field** shrinks with numerical aperture: focusing is easy at 4× and very
  fiddly at 100×, as on a real microscope.
- Objects smaller than the blur fade out. That's why bacteria are barely visible at 40×,
  and why the T4 virus slide looks empty at every magnification.

### Important files
| File | Role |
|---|---|
| `src/scene/microscope/fieldShader.js` | GPU shader that draws the slide, pixel by pixel |
| `src/scene/microscope/MicroscopeWorld.jsx` | Feeds the shader the optics, slide and stage position each frame |
| `src/data/optics.js` | Objective lenses, field of view, resolution, defocus blur |
| `src/data/slides.js` | The slides: preparation, stain colour, teaching note |
| `src/ui/microscope/MicroscopePanel.jsx` | Controls |
| `src/ui/microscope/EyepieceOverlay.jsx` | Readout and scale bar over the eyepiece |
| `src/ui/microscope/layout.js` | Where the eyepiece sits; shared by the shader and the HTML |

### Concepts introduced
- **Fragment shaders:** a small program that runs on the GPU once for every pixel, in parallel.
- **Signed distance functions:** each cell shape is a formula giving the distance to its
  outline. Negative means inside. Blur is just how soft the edge is.
- **Procedural generation with hashing:** the slide is split into a grid; a hash of each
  square's coordinates decides whether it holds a cell, where, and at what angle.
  The slide is endless and costs nothing to store.

### Limitations
- Real microscopes flip the image (move the slide right and the image moves left); this one doesn't.
- Cells are simplified 2D shapes, not photographs.
- Dark-field is offered for every slide; in practice it's mostly used for live, unstained samples.
- No light-intensity or condenser controls.

---

## Stage 5: More organisms, information panels, library and sound

### What was built
- **Five new organisms with procedural 3D models**, one or more per group:
  | Group | Organism | Model highlights | Animation |
  |---|---|---|---|
  | Bacteria | *Staphylococcus aureus* | Grape-like cluster; wall, membrane, capsule, nucleoids, ribosomes; one cell mid-division | Brownian jiggle (it can't swim) |
  | Viruses | Bacteriophage T4 | Elongated icosahedral head with DNA inside, collar, ridged contractile sheath, baseplate, six tail fibres | Tail fibres flex |
  | Fungi | *Saccharomyces cerevisiae* | Budding cell; nucleus, vacuole, mitochondria, lipid droplets, bud scars | Bud grows |
  | Protozoa | *Paramecium caudatum* | Slipper shape with oral groove; ~900 cilia; macro- and micronucleus; star-shaped contractile vacuoles; food vacuoles; trichocysts | Cilia beat in waves; vacuoles pulse in turn; body rotates |
  | Algae | *Chlamydomonas reinhardtii* | Cup-shaped chloroplast, pyrenoid, eyespot, nucleus, contractile vacuoles | Two flagella beat in a breaststroke |
- **Full profiles** in tabs: Overview (size, habitat, characteristics), Structure, Reproduction,
  Facts, Classification and Sources. Statements simplified for learning carry a
  **Simplified** badge; everything else is established science. Recently revised
  classifications (*S. aureus*'s order, T4's family and species name) say so.
- **Microbe Library** at the library terminal: every organism grouped by type, which ones
  you've observed, and buttons to open the 3D model or the microscope slide.
- **Sound**, synthesised live (no audio files): lab hum and incubator beeps, footsteps,
  transition whooshes, and a soundscape for each organism. A speaker button mutes it,
  and the choice is remembered. The app states that the sounds are designed atmosphere.
- **Progress** (organisms observed) is saved in your browser.
- The scale bar switches to nanometres for viruses; each organism is magnified by a
  different amount, from ×9 (T4) down to ×0.016 (*Paramecium*).

### Important files
| File | Role |
|---|---|
| `src/data/organisms.js` | All scientific content and references |
| `src/organisms/*.jsx` | One model per organism |
| `src/organisms/registry.js` | How each model is magnified, posed and framed |
| `src/organisms/available.js` | Which organisms have models (no 3D code, so the interface can use it) |
| `src/ui/OrganismProfile.jsx` | The tabbed profile, shared by the card and the library |
| `src/ui/Library.jsx` | The library panel |
| `src/audio/sound.js` | The sound engine and every soundscape |

### Concepts introduced
- **GPU animation:** *Paramecium*'s cilia bend in a small addition to the vertex shader,
  so 900 cilia animate for almost no CPU cost.
- **Nested transforms:** each *Chlamydomonas* flagellum is a chain of segments, each attached
  to the one before, so a small bend at every joint curls the whole flagellum.
- **Web Audio synthesis:** oscillators and filtered noise, shaped by envelopes and slow
  "LFO" wobbles, make every sound in the app.

### Limitations
- Sounds are artistic; they're not recordings and don't represent real organism sounds.
- Organelle sizes and numbers are simplified, as each model's notes say.
- Not every profile statement links to a specific page in its reference.

---

## Stage 6: Structure inspection

### What was built
- A **Structures** button in the specimen view. It stops the model turning and pins a label
  to each structure. The labels move with the model as you rotate and zoom.
- Tap a label, or a name in the panel, to make that part of the model **glow and pulse**
  and read what it does.
- **Each organism has its own structures**, matching its real organisation:
  | Organism | Structures |
  |---|---|
  | *E. coli* | Outer membrane, cell wall, cell membrane, cytoplasm, ribosomes, nucleoid, flagella, fimbriae |
  | *S. aureus* | Capsule, cell wall, cell membrane, nucleoid, ribosomes, division septum |
  | T4 | Head, DNA genome, neck and collar, contractile sheath, baseplate, tail fibres |
  | Yeast | Cell wall, cell membrane, nucleus, vacuole, mitochondria, bud, bud scars |
  | *Paramecium* | Pellicle, cilia, oral groove, food vacuoles, macronucleus, micronucleus, contractile vacuoles, trichocysts |
  | *Chlamydomonas* | Cell wall, chloroplast, pyrenoid, eyespot, nucleus, contractile vacuoles, flagella |

### Important files
| File | Role |
|---|---|
| `src/data/structures.js` | Names and explanations |
| `src/organisms/anchors.js` | Where each label points on its model |
| `src/organisms/layouts.js` | Random layouts shared by a model and its labels (e.g. the *S. aureus* cluster) |
| `src/organisms/parts.js` | `pulseParts`: makes the selected structure glow |
| `src/scene/specimen/StructureLabels.jsx` | Labels pinned in 3D (drei's `<Html>`) |
| `src/ui/StructurePanel.jsx`, `SpecimenToolbar.jsx` | The panel and its button |

### Concepts introduced
- **HTML in 3D space:** each label is ordinary HTML, positioned every frame by projecting a
  3D point onto the screen. Text stays sharp and tappable at any zoom.
- **Highlighting by material:** every model groups its materials by structure, so one
  function can make any structure glow.

### Limitations
- Labels on the far side of the model stay visible instead of hiding behind it.
- Some labels can overlap from certain angles; rotate the view to separate them.

---

## Stage 7: Growth and reproduction (binary fission)

### What was built
- The **incubator** now opens a growth chamber where an *E. coli* cell divides by binary fission.
- **Five stages**, each explained as it happens:
  1. **Cell growth:** the cell lengthens and fills with more ribosomes.
  2. **DNA replication:** a second copy of the chromosome appears (glowing while it's
     being copied) and the copies start to separate.
  3. **Cell elongation:** the cell stretches to about twice its starting length, with the
     chromosomes in opposite halves.
  4. **Septum formation:** a glowing FtsZ "Z ring" appears at the middle, the cell pinches
     inwards, and the septum grows across.
  5. **Separation:** two identical daughter cells move apart.
- **Controls:** play/pause, replay, 0.5× / 1× / 2× speed, a scrubber, and a stage list you can jump to.
- A clock maps the animation onto a 20-minute division cycle (ideal lab conditions).
- Notes say what's simplified: the stages overlap in real cells, and flagella are left out.

### Important files
| File | Role |
|---|---|
| `src/data/fission.js` | Stage timings, explanations and notes |
| `src/scene/growth/FissionCell.jsx` | The dividing cell |
| `src/scene/growth/fissionState.js` | Animation position, shared by the scene and the panel |
| `src/ui/growth/FissionPanel.jsx` | Playback controls and explanations |

### Concepts introduced
- **Deforming geometry every frame:** the cell outline is a grid of vertices whose radius
  is recalculated from a formula: a capsule with a pinch in the middle. It's rebuilt
  60 times a second and cheap enough for phones.
- **Timeline animation:** everything is a function of one number, `t` from 0 to 1.
  Scrubbing, replaying and changing speed only change how `t` moves.

### Limitations
- One division cycle only; it doesn't continue into a growing population.
- Chromosome segregation is shown as the two copies sliding apart; the real molecular
  machinery is more complex.

---

## Stage 8: The Discovery Wall

### What was built
- The west wall now shows **ten timeline cards**, from Hooke's *Micrographia* (1665) to the
  first electron microscope (1931).
- **Explore history** opens a timeline panel. Each discovery covers what happened, why it
  mattered, links to related organisms or slides in MicroWorld, and sources.
  | Year | Who | Discovery |
  |---|---|---|
  | 1665 | Robert Hooke | *Micrographia*; named "cells" |
  | 1676 | Antonie van Leeuwenhoek | First descriptions of microorganisms |
  | 1857–1862 | Louis Pasteur | Fermentation by microbes; swan-neck flasks |
  | 1876–1882 | Robert Koch | Anthrax and tuberculosis bacteria; Koch's postulates |
  | 1884 | Hans Christian Gram | The Gram stain |
  | 1885 | Theodor Escherich | Described *E. coli* |
  | 1892–1898 | Ivanovsky and Beijerinck | Discovery of viruses |
  | 1915–1917 | Twort and d'Hérelle | Bacteriophages |
  | 1928 | Alexander Fleming | Penicillin |
  | 1931 | Ruska and Knoll | The electron microscope |
- Entries you've read are remembered.

### Portraits
This environment can't download images from Wikimedia Commons, so **no portraits are
bundled yet**. Each entry shows the scientist's initials and says the portrait hasn't been
added. Hooke's says that no authentic portrait of him survives. `public/portraits/README.md`
explains how to add public-domain portraits with their credit and licence.

### Important files
| File | Role |
|---|---|
| `src/data/history.js` | Timeline content, sources, portrait slots |
| `src/ui/HistoryPanel.jsx` | Timeline panel |
| `src/scene/lab/stations/HistoryWall.jsx` | The wall in the lab |

### Limitations
- No portraits yet (see above).
- The timeline stops in 1931. Later milestones, such as DNA's structure, the first genome
  sequences and CRISPR, would be natural additions.

---

## Stage 9: Identification quiz and Lab Journal

### What was built
- **Identification Quiz** at the quiz terminal. Six questions per round:
  - Five unlabelled slides, one per visible organism in random order, shown at a
    magnification where a trained eye could recognise them. Sometimes the slide uses
    dark-field instead of bright-field. The slide is pre-focused, but you can still change
    lens, light and focus.
  - Four answer choices. After answering, the correct name is revealed with how to recognise
    the organism (shape, size, stain colour, arrangement).
  - A final concept question: why does the bacteriophage T4 slide look empty?
  - Your score at the end; the best score is saved.
- **Lab Journal** (book button in the lab's top bar) with eight goals:
  1. Open a specimen's 3D model
  2. Inspect a cell structure
  3. Bring a slide into sharp focus at 1000×
  4. Try dark-field illumination
  5. Watch a complete binary fission
  6. Read three discoveries on the Discovery Wall
  7. Score 5 or more in the identification quiz
  8. Observe all six organisms
  It also shows which organisms you've observed (tap one to open it), your best quiz
  score, the discoveries read, and a reset button.
- A **next-goal chip** in the lab shows what to do next and opens the journal.
- Everything is saved in your browser (`localStorage`), so progress survives reloads but
  stays on that device.

### Important files
| File | Role |
|---|---|
| `src/data/quiz.js` | Recognition clues, the concept question, building a round |
| `src/data/objectives.js` | The eight journal goals and how each is checked |
| `src/ui/microscope/QuizBox.jsx` | Question, answers and reveal |
| `src/ui/Journal.jsx`, `src/ui/GoalChip.jsx` | Journal and next-goal chip |
| `src/state/store.js` | Quiz flow, progress saving |

### Limitations
- Progress isn't shared between devices or browsers.
- Quiz rounds always contain the same six questions, in a different order.

---

## Stage 10: Mobile optimisation and final testing

### What was done
- **Phones held sideways:** panels move to the side (as on desktop) and the bottom bar slims
  down, so the eyepiece, the 3D models and the fission animation stay visible. The camera
  framing and the microscope view use the same layout rule as the CSS.
- **Notched screens:** the top bar and side panels respect the safe-area insets.
- **Graphics setting** in the Lab Journal (High / Low), remembered. MicroWorld still switches to
  Low automatically if the frame rate drops; Low halves *Paramecium*'s cilia and uses fewer
  background organisms and particles.
- **Sound on iPhone:** audio now starts from any of the gestures Safari accepts.
- **No double-tap zoom** on buttons (`touch-action: manipulation`).
- **Fewer draw calls:** *Chlamydomonas* went from 181 to about 86 (shared flagellum geometry,
  simpler background copies).
- **Memory leaks fixed:** the lab's tiled floor and wall textures, the scientist's coat, the
  glassware and the reflection environment were being re-created on every visit. GPU memory
  now stays flat however often you move between worlds (there's a test for it).

### Performance (headless desktop browser)
| World | Draw calls | Triangles |
|---|---|---|
| Lab | ~105 | ~78k |
| Specimen views | 35–90 | 13k–130k |
| Microscope | 1 | – |
| Growth chamber | 9 | ~25k |

Downloads (compressed): ~97 KB for the page and interface, ~300 KB for the 3D code.

### Testing
Over 40 automated browser tests run on every push, at desktop and iPhone sizes:
lab movement, collisions, touch joystick and pinch, every station, the microscope controls,
all six organisms and their tabs, structure labels, the fission controls, the Discovery Wall,
a full quiz round with scoring, the journal, the sound toggle, the no-WebGL fallback,
phone-sideways layout and GPU memory.

### Limitations
- **Not yet tested on a physical iPhone.** Everything was checked in emulated iPhone viewports.
  Real-device frame rate, touch feel and audio need a check on your phone.
- No historical portraits yet (see Stage 8).
- Progress is saved per browser.
