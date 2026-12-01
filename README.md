# MicroWorld

An interactive 3D microbiology lab in the browser. Walk around a virtual laboratory as a
scientist, look down a microscope, inspect microorganisms in 3D, watch a bacterium divide,
learn how microbes were discovered and test yourself in a quiz.

**Live site:** https://jesuschrist7arch.github.io/MicroWorld/

> The 3D models are stylised educational representations. Colours and proportions are not
> exact microscopy images, and the sounds are designed atmosphere: microbes make no sound
> we could hear.

## What's inside

| Station | What you can do |
|---|---|
| **Specimen Station** | Explore a magnified 3D model, read its full profile, and tap **Structures** to label and highlight its parts |
| **Microscope** | Six slides; 4× to 100× oil objectives; bright-field and dark-field; coarse and fine focus. The optics follow real field-of-view and resolution limits |
| **Microbe Library** | Referenced profiles: classification, characteristics, habitat, structure, reproduction, facts |
| **Incubator** | Binary fission of *E. coli*, step by step, with playback controls |
| **Discovery Wall** | Ten discoveries from 1665 to 1931 |
| **Identification Quiz** | Name the organism on unlabelled slides |
| **Lab Journal** | Eight goals, organisms observed, best score |

**Organisms:** *Escherichia coli* and *Staphylococcus aureus* (bacteria), bacteriophage T4
(virus), *Saccharomyces cerevisiae* (fungus), *Paramecium caudatum* (protozoan),
*Chlamydomonas reinhardtii* (microscopic alga).

## Controls

| | Phone | Desktop |
|---|---|---|
| Walk | Left thumb, lower-left corner | WASD / arrow keys (Shift to run) |
| Look | Drag with right thumb | Drag |
| Zoom | Pinch | Scroll |
| Use a station | Tap the button that appears | E or Enter |
| Jump to a station | Bottom bar | Bottom bar |
| Microscope | Drag to move the slide | Drag; scroll for fine focus |

## Build stages

All ten are complete:

1. Foundation and visual environment
2. First interactive organism (*E. coli*)
3. Walkable lab with a third-person scientist
4. Microscope station
5. More organisms, information panels, library and sound
6. Structure inspection
7. Binary fission
8. Discovery Wall
9. Identification quiz and Lab Journal
10. Mobile optimisation and final testing

## Stack

React · Three.js via React Three Fiber and drei · zustand · Web Audio · Vite · Playwright

## Run locally

```bash
npm install
npm run dev
```

`npm run build` builds the site into `dist/`. `npm run lint` checks the code.
`npm run test:e2e` runs the browser tests against the built site (desktop and iPhone sizes).
Every push to `main` is linted, built and tested on GitHub before it's published.

## Docs

- [Architecture](docs/ARCHITECTURE.md): how the app is organised and why
- [Development log](docs/DEVELOPMENT.md): what each stage built, how to test it, known limitations
