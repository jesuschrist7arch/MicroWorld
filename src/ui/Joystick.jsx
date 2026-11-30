import { useEffect, useRef, useState } from 'react'
import { input } from '../input/controls.js'

const RADIUS = 52 // px the knob can travel from the centre
const DEAD_ZONE = 0.12

// A "floating" on-screen joystick for touch screens. Put your thumb down anywhere
// in the lower-left area and the stick appears under it; drag to walk. Push
// further for faster movement. Lifting your thumb stops the scientist.
export default function Joystick() {
  const zone = useRef(null)
  const knob = useRef(null)
  const [origin, setOrigin] = useState(null) // where the thumb first landed
  const active = useRef(null) // pointer id currently steering

  useEffect(() => () => {
    input.joyX = input.joyY = 0
  }, [])

  const update = (e, o) => {
    let dx = e.clientX - o.x
    let dy = e.clientY - o.y
    const len = Math.hypot(dx, dy)
    if (len > RADIUS) {
      dx = (dx / len) * RADIUS
      dy = (dy / len) * RADIUS
    }
    if (knob.current) knob.current.style.transform = `translate(${dx}px, ${dy}px)`
    const nx = dx / RADIUS
    const ny = -dy / RADIUS // screen y points down; forward is up
    const mag = Math.hypot(nx, ny)
    // Ignore tiny movements near the centre, then rescale so movement starts smoothly.
    const scaled = mag < DEAD_ZONE ? 0 : (mag - DEAD_ZONE) / (1 - DEAD_ZONE)
    input.joyX = mag ? (nx / mag) * scaled : 0
    input.joyY = mag ? (ny / mag) * scaled : 0
  }

  const onDown = (e) => {
    if (active.current !== null) return
    active.current = e.pointerId
    zone.current.setPointerCapture(e.pointerId)
    const rect = zone.current.getBoundingClientRect()
    // x/y: screen position for the maths; left/top: position inside the zone for drawing
    const o = { x: e.clientX, y: e.clientY, left: e.clientX - rect.left, top: e.clientY - rect.top }
    setOrigin(o)
    update(e, o)
  }
  const onMove = (e) => {
    if (e.pointerId !== active.current || !origin) return
    update(e, origin)
  }
  const onUp = (e) => {
    if (e.pointerId !== active.current) return
    active.current = null
    setOrigin(null)
    input.joyX = input.joyY = 0
    if (knob.current) knob.current.style.transform = ''
  }

  return (
    <div
      ref={zone}
      className="joystick-zone"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      aria-hidden="true"
    >
      <div
        className="joystick"
        data-active={Boolean(origin)}
        style={origin ? { left: origin.left, top: origin.top } : undefined}
      >
        <div ref={knob} className="joystick-knob" />
      </div>
    </div>
  )
}
