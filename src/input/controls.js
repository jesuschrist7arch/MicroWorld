// Live input state, shared by the on-screen joystick, the keyboard and the 3D scene.
// It's a plain object (not React state) because it changes every frame and
// nothing on screen needs to re-render when it does.
export const input = {
  joyX: 0, // joystick: -1 (left) .. 1 (right)
  joyY: 0, // joystick: -1 (back) .. 1 (forward)
  lookDX: 0, // accumulated drag since last frame, in px
  lookDY: 0,
  zoom: 0, // accumulated pinch / wheel
  keys: new Set(),
}

const FORWARD = ['KeyW', 'ArrowUp']
const BACK = ['KeyS', 'ArrowDown']
const LEFT = ['KeyA', 'ArrowLeft']
const RIGHT = ['KeyD', 'ArrowRight']
const RUN = ['ShiftLeft', 'ShiftRight']
const MOVE_KEYS = new Set([...FORWARD, ...BACK, ...LEFT, ...RIGHT, ...RUN])

const has = (codes) => codes.some((c) => input.keys.has(c))

/** Combined movement from joystick and keys: x = strafe, y = forward, both -1..1. */
export function readMove() {
  let x = input.joyX
  let y = input.joyY
  if (has(FORWARD)) y += 1
  if (has(BACK)) y -= 1
  if (has(RIGHT)) x += 1
  if (has(LEFT)) x -= 1
  const length = Math.hypot(x, y)
  if (length > 1) {
    x /= length
    y /= length
  }
  return { x, y, run: has(RUN) }
}

/** Starts listening to the keyboard. Returns a function that stops it. */
export function attachKeyboard() {
  const typing = (e) => e.target instanceof HTMLElement && e.target.matches('input, textarea, select')
  const down = (e) => {
    if (typing(e) || e.metaKey || e.ctrlKey) return
    if (MOVE_KEYS.has(e.code)) {
      input.keys.add(e.code)
      e.preventDefault()
    }
  }
  const up = (e) => input.keys.delete(e.code)
  const clear = () => input.keys.clear()
  window.addEventListener('keydown', down)
  window.addEventListener('keyup', up)
  window.addEventListener('blur', clear)
  return () => {
    window.removeEventListener('keydown', down)
    window.removeEventListener('keyup', up)
    window.removeEventListener('blur', clear)
    clear()
  }
}
