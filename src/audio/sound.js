// MicroWorld's sound, synthesised live with the Web Audio API (no audio files).
//
// Microorganisms make no sound we could hear. Each organism's soundscape is
// designed atmosphere, inspired by how it moves or lives: E. coli's whirring
// flagella, yeast's fizzing CO2, Paramecium's rippling cilia, and so on.
//
// Browsers only allow sound after the user has tapped or pressed a key, so the
// audio engine starts on the first interaction (see `unlock`).

const MUTE_KEY = 'microworld-muted'

let ctx = null
let master = null
let noise = null
let current = null // the active ambience: { name, stop }
let wanted = null // the ambience requested, possibly before audio was unlocked
let muted = readMuted()
const listeners = new Set()

function readMuted() {
  try {
    return localStorage.getItem(MUTE_KEY) === '1'
  } catch {
    return false
  }
}

export function isMuted() {
  return muted
}

export function onMuteChange(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function setMuted(value) {
  muted = value
  try {
    localStorage.setItem(MUTE_KEY, value ? '1' : '0')
  } catch {
    // ignore: preference just won't be remembered
  }
  if (master) master.gain.setTargetAtTime(value ? 0 : 0.9, ctx.currentTime, 0.15)
  listeners.forEach((fn) => fn(value))
}

/** Start the audio engine. Must be called from a user gesture. */
export function unlock() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume()
    return
  }
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return
  ctx = new AC()
  master = ctx.createGain()
  master.gain.value = muted ? 0 : 0.9
  master.connect(ctx.destination)
  // Two seconds of white noise, reused by every noise-based sound.
  noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
  const data = noise.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  if (wanted) setScene(wanted)
}

// ---------- Building blocks ----------

function noiseSource() {
  const src = ctx.createBufferSource()
  src.buffer = noise
  src.loop = true
  return src
}

function envelope(gainNode, peak, attack, decay, at = ctx.currentTime) {
  gainNode.gain.setValueAtTime(0, at)
  gainNode.gain.linearRampToValueAtTime(peak, at + attack)
  gainNode.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay)
}

/** A short tone with a quick fade; `glide` bends the pitch. */
function blip(out, { freq = 660, type = 'sine', peak = 0.03, attack = 0.005, decay = 0.08, glide = 1 } = {}) {
  const t = ctx.currentTime
  const osc = ctx.createOscillator()
  const g = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t)
  if (glide !== 1) osc.frequency.exponentialRampToValueAtTime(freq * glide, t + attack + decay)
  envelope(g, peak, attack, decay, t)
  osc.connect(g).connect(out)
  osc.start(t)
  osc.stop(t + attack + decay + 0.05)
}

/** A short burst of filtered noise; `sweepTo` moves the filter for a whoosh. */
function burst(out, { freq = 700, type = 'lowpass', q = 1, peak = 0.05, attack = 0.005, decay = 0.07, sweepTo } = {}) {
  const t = ctx.currentTime
  const src = noiseSource()
  const filter = ctx.createBiquadFilter()
  filter.type = type
  filter.frequency.setValueAtTime(freq, t)
  filter.Q.value = q
  if (sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, t + attack + decay)
  const g = ctx.createGain()
  envelope(g, peak, attack, decay, t)
  src.connect(filter).connect(g).connect(out)
  src.start(t, Math.random() * 1.5)
  src.stop(t + attack + decay + 0.05)
}

/** A continuous layer: returns its output gain and a list of nodes to stop later. */
function drone(out, { freq, type = 'sine', gain = 0.02, detune = 0 }) {
  const osc = ctx.createOscillator()
  osc.type = type
  osc.frequency.value = freq
  osc.detune.value = detune
  const g = ctx.createGain()
  g.gain.value = gain
  osc.connect(g).connect(out)
  osc.start()
  return [osc]
}

function filteredNoise(out, { freq, type = 'lowpass', q = 0.7, gain = 0.03, lfoRate, lfoDepth = 0 }) {
  const src = noiseSource()
  const filter = ctx.createBiquadFilter()
  filter.type = type
  filter.frequency.value = freq
  filter.Q.value = q
  const g = ctx.createGain()
  g.gain.value = gain
  src.connect(filter).connect(g).connect(out)
  src.start()
  const nodes = [src]
  if (lfoRate) {
    // A slow oscillator wobbling the volume: waves, pulses, whirring.
    const lfo = ctx.createOscillator()
    lfo.frequency.value = lfoRate
    const depth = ctx.createGain()
    depth.gain.value = lfoDepth
    lfo.connect(depth).connect(g.gain)
    lfo.start()
    nodes.push(lfo)
  }
  return nodes
}

// ---------- Ambiences ----------

// Each returns a list of running nodes and timers. `out` is a gain that fades in and out.
const AMBIENCES = {
  lab: (out) => {
    const nodes = [...filteredNoise(out, { freq: 320, gain: 0.05 }), ...drone(out, { freq: 100, gain: 0.006 })]
    // The incubator beeps now and then.
    const timers = [repeat(() => blip(out, { freq: 1320, peak: 0.012, decay: 0.12 }), 18000, 30000)]
    return { nodes, timers }
  },
  microscope: (out) => ({
    // The lamp's transformer hum.
    nodes: [...drone(out, { freq: 120, type: 'triangle', gain: 0.008 }), ...filteredNoise(out, { freq: 200, gain: 0.025 })],
    timers: [],
  }),
  fission: (out) => ({
    nodes: [...waterBed(out), ...drone(out, { freq: 196, gain: 0.006 })],
    timers: [],
  }),
  ecoli: (out) => ({
    // Watery bed plus a fast whirr, like spinning flagellar motors.
    nodes: [...waterBed(out), ...filteredNoise(out, { freq: 900, type: 'bandpass', q: 4, gain: 0.012, lfoRate: 11, lfoDepth: 0.012 })],
    timers: [],
  }),
  saureus: (out) => ({
    // Non-motile clusters jostled by water: soft, random pops.
    nodes: waterBed(out),
    timers: [repeat(() => blip(out, { freq: 300 + Math.random() * 400, peak: 0.025, decay: 0.09, glide: 0.8 }), 140, 520)],
  }),
  t4: (out) => ({
    // A low metallic pulse, like a spring-loaded tail ready to fire.
    nodes: [...drone(out, { freq: 55, gain: 0.02 }), ...drone(out, { freq: 82.5, gain: 0.012, detune: 7 })],
    timers: [
      repeat(() => {
        blip(out, { freq: 220, type: 'triangle', peak: 0.03, attack: 0.01, decay: 1.2, glide: 0.5 })
        burst(out, { freq: 120, peak: 0.05, decay: 0.25 })
      }, 3200, 3200),
    ],
  }),
  yeast: (out) => ({
    // Fizz, after the carbon dioxide that yeast releases when it ferments sugar.
    nodes: waterBed(out),
    timers: [repeat(() => blip(out, { freq: 1200 + Math.random() * 1400, peak: 0.01, decay: 0.05, glide: 1.6 }), 50, 220)],
  }),
  paramecium: (out) => ({
    // A rippling shimmer for waves of cilia, and a slow pulse for the contractile vacuoles.
    nodes: [...waterBed(out), ...filteredNoise(out, { freq: 3000, type: 'bandpass', q: 0.8, gain: 0.014, lfoRate: 0.7, lfoDepth: 0.012 })],
    timers: [repeat(() => blip(out, { freq: 140, peak: 0.04, attack: 0.05, decay: 0.9, glide: 0.5 }), 8000, 8000)],
  }),
  chlamydomonas: (out) => ({
    // A bright, gentle chord for a sun-loving alga, and paired strokes for its two flagella.
    nodes: [...waterBed(out), ...drone(out, { freq: 523.25, gain: 0.004 }), ...drone(out, { freq: 659.25, gain: 0.003 })],
    timers: [
      repeat(() => {
        burst(out, { freq: 400, type: 'bandpass', q: 2, peak: 0.03, attack: 0.04, decay: 0.25, sweepTo: 1200 })
      }, 1100, 1100),
    ],
  }),
}

function waterBed(out) {
  return [...filteredNoise(out, { freq: 420, gain: 0.03, lfoRate: 0.15, lfoDepth: 0.012 }), ...drone(out, { freq: 55, gain: 0.012 })]
}

/** Calls fn at random intervals between min and max ms. Returns a stop function. */
function repeat(fn, min, max) {
  let id
  const next = () => {
    id = setTimeout(() => {
      fn()
      next()
    }, min + Math.random() * (max - min))
  }
  next()
  return () => clearTimeout(id)
}

/** Switch the background sound, crossfading from the previous one. */
export function setScene(name) {
  wanted = name
  if (!ctx || current?.name === name) return
  const old = current
  current = null
  if (old) old.stop()
  const build = AMBIENCES[name]
  if (!build) return
  const out = ctx.createGain()
  out.gain.value = 0
  out.gain.setTargetAtTime(1, ctx.currentTime, 0.6)
  out.connect(master)
  const { nodes, timers } = build(out)
  current = {
    name,
    stop: () => {
      timers.forEach((stop) => stop())
      out.gain.setTargetAtTime(0, ctx.currentTime, 0.3)
      setTimeout(() => {
        nodes.forEach((n) => n.stop())
        out.disconnect()
      }, 1500)
    },
  }
}

// ---------- One-off effects ----------

export function footstep() {
  if (ctx) burst(master, { freq: 500 + Math.random() * 300, peak: 0.045, decay: 0.06 })
}

export function whoosh() {
  if (ctx) burst(master, { freq: 300, type: 'bandpass', q: 1.5, peak: 0.05, attack: 0.1, decay: 0.4, sweepTo: 2000 })
}

export function click() {
  if (ctx) blip(master, { freq: 880, peak: 0.025, decay: 0.05 })
}
