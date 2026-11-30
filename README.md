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
| 3 | Information panels and microbe library | ⏳ |
| 4 | Structure inspection | ⏳ |
| 5 | Growth and reproduction (binary fission) | ⏳ |
| 6 | Identification quiz | ⏳ |
| 7 | Mobile optimisation and final testing | ⏳ |

## Stack

React · Three.js via React Three Fiber and drei · zustand · Vite

## Run locally

```bash
npm install
npm run dev
```

`npm run build` creates the production site in `dist/`. `npm run lint` checks the code.

## Docs

- [Architecture](docs/ARCHITECTURE.md): how the app is organised and why
- [Development log](docs/DEVELOPMENT.md): what each stage built, how to test it, known limitations
