# microworld

A small 3D world built with React, Three.js and Vite.

## Stack

- [React](https://react.dev)
- [Three.js](https://threejs.org) via [React Three Fiber](https://r3f.docs.pmnd.rs) and [drei](https://drei.docs.pmnd.rs)
- [Vite](https://vite.dev)

## Getting started

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` — start the dev server
- `npm run build` — build for production into `dist/`
- `npm run preview` — preview the production build
- `npm run lint` — lint with oxlint

## Structure

```
src/
  main.jsx   entry point
  App.jsx    canvas, camera, lights, controls
  World.jsx  scene contents
```
