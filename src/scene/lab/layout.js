// The floor plan of the lab. Units are metres; y is up.
// The room spans x -7..7 and z -6..6 (14 × 12 m). The entrance is in the south wall
// (z = +6), and the MICRO WORLD sign faces it on the north wall (z = -6).
//
//            N  [library]   [bench + SIGN]   [incubator]
//   [history                                        [microscope
//    wall]                 (specimen)                  bench]
//   [fume hood]                                      [quiz]
//            S  [shelves]       DOOR          [posters]

export const ROOM = { halfX: 7, halfZ: 6, height: 3.2 }

// Each station: where it stands, where you must be to use it (interact),
// and where quick-travel puts you (approach). `facing` is the direction the
// character faces, `cameraYaw` places the camera behind them, a little to one side
// so the character doesn't hide the station.
export const STATION_LAYOUT = {
  specimen: {
    position: [0, 0, -0.6],
    interact: { point: [0, -0.6], radius: 1.7 },
    marker: { position: [0, -0.6], radius: 1.05 },
    approach: { position: [0, 1.05], facing: Math.PI, cameraYaw: 0.35 },
  },
  microscope: {
    position: [6.45, 0, -1.2],
    interact: { point: [5.4, -1.2], radius: 1.25 },
    marker: { position: [5.35, -1.2], radius: 0.45 },
    approach: { position: [5.25, -1.2], facing: Math.PI / 2, cameraYaw: -Math.PI / 2 + 0.6 },
  },
  library: {
    position: [-4.3, 0, -5.3],
    interact: { point: [-4.3, -4.2], radius: 1.2 },
    marker: { position: [-4.3, -4.15], radius: 0.45 },
    approach: { position: [-4.3, -3.9], facing: Math.PI, cameraYaw: 0.5 },
  },
  incubator: {
    position: [4.3, 0, -5.55],
    interact: { point: [4.3, -4.3], radius: 1.25 },
    marker: { position: [4.3, -4.25], radius: 0.45 },
    approach: { position: [4.3, -4.0], facing: Math.PI, cameraYaw: -0.5 },
  },
  history: {
    position: [-6.95, 0, -0.9],
    interact: { point: [-5.7, -0.9], radius: 1.8 },
    marker: { position: [-5.6, -0.9], radius: 0.45 },
    approach: { position: [-5.4, -0.9], facing: -Math.PI / 2, cameraYaw: Math.PI / 2 - 0.5 },
  },
  quiz: {
    position: [6.3, 0, 3.0],
    interact: { point: [5.3, 3.0], radius: 1.2 },
    marker: { position: [5.25, 3.0], radius: 0.45 },
    approach: { position: [5.1, 3.0], facing: Math.PI / 2, cameraYaw: -Math.PI / 2 - 0.5 },
  },
}

export const SPAWN = { position: [0, 3.0], facing: Math.PI, cameraYaw: 0 }

// Solid boxes the character can't walk through: { min: [x, y, z], max: [x, y, z] }.
// `camera: true` boxes also stop the camera, so it never ends up inside a wall.
const box = (x0, x1, z0, z1, y1 = 1, camera = false) => ({ min: [x0, 0, z0], max: [x1, y1, z1], camera })
const { halfX: X, halfZ: Z, height: H } = ROOM

export const COLLIDERS = [
  // Walls and ceiling
  box(-X - 1, X + 1, -Z - 1, -Z, H, true), // north
  box(-X - 1, X + 1, Z, Z + 1, H, true), // south
  box(-X - 1, -X, -Z, Z, H, true), // west
  box(X, X + 1, -Z, Z, H, true), // east
  { min: [-X, H, -Z], max: [X, H + 1, Z], camera: true }, // ceiling

  // Furniture
  box(-0.55, 0.55, -1.15, -0.05, 2.1), // specimen station
  box(5.95, X, -3.2, 0.8, 1.0), // microscope bench (east wall)
  box(-2.6, 2.6, -Z, -Z + 0.75, 1.0), // sign bench (north wall)
  box(3.8, 4.8, -Z, -5.1, 1.9, true), // incubator
  box(-4.75, -3.85, -5.75, -4.85, 1.3), // library terminal
  box(5.85, 6.75, 2.55, 3.45, 1.3), // quiz terminal
  box(-X, -6.05, 2.3, 4.1, 2.4, true), // fume hood
  box(-5.6, -1.6, Z - 0.45, Z, 2.1, true), // shelves (south wall)
]
