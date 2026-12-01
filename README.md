# MicroWorld

An interactive 3D microbiology lab in the browser. Explore microorganisms,
inspect their structures, learn their scientific names and watch how they grow and
reproduce.

**Live site:** https://jesuschrist7arch.github.io/MicroWorld/

> The 3D models are stylised educational representations. Colours and proportions
> are not exact microscopy images.

## Status

| Stage | | |
|---|---|---|
| 1 | Foundation and visual environment | ✅ |
| 2 | First interactive organism: *Escherichia coli* | ✅ |
| 3 | Walkable MicroWorld lab with a third-person scientist | ✅ |
| 4 | Microscope station (bright-field, dark-field, focus, objectives) | ✅ |
| 5 | More organisms, info panels with references, library, sound | ✅ |
| 6 | Structure inspection | ✅ |
| 7 | Growth and reproduction (binary fission) | ⏳ |
| 8 | Discovery Wall: history of microbiology | ⏳ |
| 9 | Identification quiz and discovery journal | ⏳ |
| 10 | Mobile optimisation and final testing | ⏳ |

## Controls

| | Phone | Desktop |
|---|---|---|
| Walk | Left thumb, lower-left corner | WASD / arrow keys (Shift to run) |
| Look | Drag with right thumb | Drag |
| Zoom | Pinch | Scroll |
| Use a station | Tap the button that appears | E or Enter |
| Jump to a station | Bottom bar | Bottom bar |

## Stack

React · Three.js via React Three Fiber and drei · zustand · Vite

## Run locally

```bash
npm install
npm run dev
```

`npm run build` creates the production site in `dist/`. `npm run lint` checks the code.
`npm run test:e2e` runs the browser tests against the built site.

## Docs

- [Architecture](docs/ARCHITECTURE.md): how the app is organised and why
- [Development log](docs/DEVELOPMENT.md): what each stage built, how to test it, known limitations
