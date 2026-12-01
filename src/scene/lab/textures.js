import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

// Textures drawn with the 2D canvas API instead of loaded from image files.
// They're created once and cached, so walking between the lab and the
// specimen view never re-creates them.

const cache = new Map()

// Canvas text can only use a web font once it has loaded.
const fontsReady =
  typeof document !== 'undefined' && document.fonts
    ? Promise.all([document.fonts.load('600 64px Inter'), document.fonts.load('400 64px Inter'), document.fonts.load('italic 500 64px "Source Serif 4"')]).catch(() => {})
    : Promise.resolve()

const UI = 'Inter, system-ui, -apple-system, sans-serif'
const SERIF = '"Source Serif 4", Georgia, serif'
export const TEAL = '#5fe0cc'
export const AMBER = '#f2c37a'

function canvasTexture(key, width, height, draw, { repeat = false } = {}) {
  if (cache.has(key)) return cache.get(key)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  if (repeat) texture.wrapS = texture.wrapT = RepeatWrapping
  const paint = () => {
    ctx.clearRect(0, 0, width, height)
    draw(ctx, width, height)
    texture.needsUpdate = true
  }
  paint()
  fontsReady.then(paint) // repaint once the web fonts are available
  cache.set(key, texture)
  return texture
}

/**
 * Same image, different tiling: clones share the canvas but not the repeat.
 * Cached, so walking back into the lab reuses them instead of uploading new copies.
 */
export function tiled(texture, rx, ry) {
  const key = `${texture.uuid}:${rx}:${ry}`
  if (cache.has(key)) return cache.get(key)
  const t = texture.clone()
  t.repeat.set(rx, ry)
  t.needsUpdate = true
  cache.set(key, t)
  return t
}

// ---------- Surfaces ----------

/** 4 × 4 floor tiles (one texture = 2.4 m square). Seamless epoxy-resin look. */
export const floorTexture = () =>
  canvasTexture(
    'floor',
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#273136'
      ctx.fillRect(0, 0, w, h)
      // faint speckle, like poured resin
      for (let i = 0; i < 2600; i++) {
        const v = 30 + Math.random() * 22
        ctx.fillStyle = `rgba(${v},${v + 10},${v + 14},0.35)`
        ctx.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5)
      }
      ctx.strokeStyle = '#1a2225'
      ctx.lineWidth = 3
      for (let i = 0; i <= 4; i++) {
        const p = (i * w) / 4
        ctx.beginPath()
        ctx.moveTo(p, 0)
        ctx.lineTo(p, h)
        ctx.moveTo(0, p)
        ctx.lineTo(w, p)
        ctx.stroke()
      }
    },
    { repeat: true },
  )

/** Wall panels: one texture = 2.4 m wide × 3.2 m tall, seams every 1.2 m. */
export const wallTexture = () =>
  canvasTexture(
    'wall',
    256,
    512,
    (ctx, w, h) => {
      const lower = h * (1 - 1.1 / 3.2) // the lower 1.1 m is a darker, hard-wearing panel
      const grad = ctx.createLinearGradient(0, 0, 0, lower)
      grad.addColorStop(0, '#7c8d94')
      grad.addColorStop(1, '#8b9ca2')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, w, lower)
      ctx.fillStyle = '#4b5a60'
      ctx.fillRect(0, lower, w, h - lower)
      ctx.fillStyle = 'rgba(20,30,34,0.55)'
      ctx.fillRect(0, 0, 2, h)
      ctx.fillRect(w / 2 - 1, 0, 2, h)
      ctx.fillRect(0, lower - 1, w, 2)
    },
    { repeat: true },
  )

/** Front of base cabinets under benches: one texture = 1.2 m of cabinet. */
export const cabinetTexture = () =>
  canvasTexture(
    'cabinet',
    256,
    192,
    (ctx, w, h) => {
      ctx.fillStyle = '#c3cdd0'
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = '#8e9a9e'
      ctx.fillRect(0, 0, w, 3)
      ctx.fillRect(w / 2 - 1.5, 0, 3, h)
      ctx.fillRect(0, h * 0.28, w, 3)
      ctx.fillStyle = '#3d474b'
      for (const x of [w * 0.25, w * 0.75]) {
        ctx.fillRect(x - 18, h * 0.12, 36, 6) // drawer pulls
        ctx.fillRect(x + (x < w / 2 ? 34 : -40), h * 0.45, 6, 36) // door pulls
      }
    },
    { repeat: true },
  )

// ---------- Signs and labels ----------

function drawLogoMark(ctx, x, y, s) {
  ctx.save()
  ctx.strokeStyle = TEAL
  ctx.lineWidth = s * 0.09
  ctx.shadowColor = TEAL
  ctx.shadowBlur = s * 0.35
  const w = s * 1.9
  const h = s
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, h / 2)
  ctx.stroke()
  ctx.strokeStyle = AMBER
  ctx.shadowColor = AMBER
  ctx.lineWidth = s * 0.07
  ctx.beginPath()
  ctx.moveTo(x + w * 0.25, y + h / 2)
  ctx.bezierCurveTo(x + w * 0.4, y + h * 0.15, x + w * 0.55, y + h * 0.85, x + w * 0.75, y + h / 2)
  ctx.stroke()
  ctx.restore()
}

function spaced(ctx, text, x, y, spacing) {
  let cx = x
  for (const ch of text) {
    ctx.fillText(ch, cx, y)
    cx += ctx.measureText(ch).width + spacing
  }
  return cx - spacing
}

function spacedWidth(ctx, text, spacing) {
  let w = 0
  for (const ch of text) w += ctx.measureText(ch).width + spacing
  return w - spacing
}

/** The big illuminated MICRO WORLD sign. */
export const signTexture = () =>
  canvasTexture('sign', 2048, 512, (ctx, w, h) => {
    ctx.font = `600 200px ${UI}`
    ctx.textBaseline = 'middle'
    const title = 'MICRO WORLD'
    const tw = spacedWidth(ctx, title, 26)
    const logo = 170
    const total = logo * 1.9 + 70 + tw
    const x0 = (w - total) / 2
    drawLogoMark(ctx, x0, h * 0.42 - logo / 2, logo)
    ctx.fillStyle = '#e9fffb'
    ctx.shadowColor = TEAL
    ctx.shadowBlur = 40
    spaced(ctx, title, x0 + logo * 1.9 + 70, h * 0.42, 26)
    ctx.shadowBlur = 0
    ctx.font = `500 54px ${UI}`
    ctx.fillStyle = '#9fd9cf'
    const sub = 'VIRTUAL MICROBIOLOGY LABORATORY'
    const sw = spacedWidth(ctx, sub, 14)
    spaced(ctx, sub, (w - sw) / 2, h * 0.8, 14)
  })

/** Text printed around a circle on the floor around the specimen station. */
export const floorRingTexture = () =>
  canvasTexture('floor-ring', 1024, 1024, (ctx, w) => {
    const c = w / 2
    ctx.strokeStyle = 'rgba(95,224,204,0.55)'
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.arc(c, c, c - 8, 0, Math.PI * 2)
    ctx.stroke()
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(c, c, c - 96, 0, Math.PI * 2)
    ctx.stroke()
    const text = 'MICRO WORLD  ·  SPECIMEN STATION  ·  MICRO WORLD  ·  SPECIMEN STATION  ·  '
    ctx.font = `600 40px ${UI}`
    ctx.fillStyle = 'rgba(95,224,204,0.75)'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const r = c - 52
    const step = (Math.PI * 2) / text.length
    for (let i = 0; i < text.length; i++) {
      const a = i * step - Math.PI / 2
      ctx.save()
      ctx.translate(c + Math.cos(a) * r, c + Math.sin(a) * r)
      ctx.rotate(a + Math.PI / 2)
      ctx.fillText(text[i], 0, 0)
      ctx.restore()
    }
  })

/** Station name plate: title plus a small status line. */
export const labelTexture = (title, subtitle, ready = true) =>
  canvasTexture(`label:${title}:${subtitle}:${ready}`, 512, 128, (ctx, w, h) => {
    ctx.fillStyle = 'rgba(6,14,18,0.92)'
    ctx.beginPath()
    ctx.roundRect(2, 2, w - 4, h - 4, 18)
    ctx.fill()
    ctx.strokeStyle = ready ? TEAL : 'rgba(242,195,122,0.7)'
    ctx.lineWidth = 3
    ctx.stroke()
    ctx.fillStyle = ready ? TEAL : AMBER
    ctx.beginPath()
    ctx.arc(40, 50, 8, 0, Math.PI * 2)
    ctx.fill()
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#eef7f5'
    ctx.font = `600 40px ${UI}`
    spaced(ctx, title.toUpperCase(), 66, 52, 3)
    ctx.fillStyle = '#93aaa8'
    ctx.font = `500 26px ${UI}`
    ctx.fillText(subtitle, 66, 94)
  })

/** A screen showing a title, for the library and quiz terminals. */
export const screenTexture = (title, line) =>
  canvasTexture(`screen:${title}`, 512, 320, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#0c2a2e')
    g.addColorStop(1, '#06161a')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
    drawLogoMark(ctx, 34, 32, 34)
    ctx.fillStyle = '#9fd9cf'
    ctx.font = `600 22px ${UI}`
    ctx.textBaseline = 'middle'
    spaced(ctx, 'MICRO WORLD', 112, 49, 4)
    ctx.fillStyle = '#eef7f5'
    ctx.font = `600 46px ${UI}`
    ctx.fillText(title, 34, 150)
    ctx.fillStyle = AMBER
    ctx.font = `500 26px ${UI}`
    ctx.fillText(line, 34, 206)
    ctx.strokeStyle = 'rgba(95,224,204,0.25)'
    ctx.lineWidth = 2
    for (let i = 0; i < 3; i++) {
      ctx.beginPath()
      ctx.roundRect(34 + i * 150, 246, 130, 44, 10)
      ctx.stroke()
    }
  })

/** Incubator temperature readout. 37 °C is the standard incubation temperature for E. coli. */
export const incubatorDisplayTexture = () =>
  canvasTexture('incubator-display', 256, 96, (ctx, w, h) => {
    ctx.fillStyle = '#071012'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = AMBER
    ctx.shadowColor = AMBER
    ctx.shadowBlur = 12
    ctx.font = `600 54px ${UI}`
    ctx.textBaseline = 'middle'
    ctx.fillText('37.0 °C', 22, h / 2 + 2)
  })

/** Door plaque. Biosafety level 1 suits harmless lab strains such as E. coli K-12. */
export const doorSignTexture = () =>
  canvasTexture('door-sign', 512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#eef3f2'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#0f3d3a'
    ctx.fillRect(0, 0, w, 70)
    drawLogoMark(ctx, 24, 18, 34)
    ctx.fillStyle = '#e9fffb'
    ctx.font = `600 30px ${UI}`
    ctx.textBaseline = 'middle'
    spaced(ctx, 'MICRO WORLD · LAB 01', 104, 36, 3)
    ctx.fillStyle = '#16282b'
    ctx.font = `600 34px ${UI}`
    ctx.fillText('Biosafety Level 1', 28, 120)
    ctx.font = `400 24px ${UI}`
    ctx.fillStyle = '#3c5154'
    ctx.fillText('Lab coat and gloves required.', 28, 170)
    ctx.fillText('Wash hands before leaving.', 28, 206)
  })

/** Educational poster with well-established approximate sizes. */
export const sizesPosterTexture = () =>
  canvasTexture('poster-sizes', 512, 720, (ctx, w, h) => {
    ctx.fillStyle = '#0d1e22'
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = 'rgba(95,224,204,0.4)'
    ctx.lineWidth = 3
    ctx.strokeRect(14, 14, w - 28, h - 28)
    ctx.fillStyle = TEAL
    ctx.font = `600 22px ${UI}`
    ctx.textBaseline = 'alphabetic'
    spaced(ctx, 'MICRO WORLD', 44, 70, 4)
    ctx.fillStyle = '#eef7f5'
    ctx.font = `600 44px ${UI}`
    ctx.fillText('How small?', 44, 128)
    const rows = [
      ['Red blood cell', '~7–8 µm'],
      ['E. coli (length)', '~2 µm'],
      ['Light microscope limit', '~0.2 µm'],
      ['Influenza virus', '~0.1 µm'],
      ['Ribosome', '~0.02 µm'],
    ]
    rows.forEach(([name, size], i) => {
      const y = 210 + i * 98
      const r = 34 - i * 6.5
      ctx.fillStyle = i === 2 ? AMBER : TEAL
      ctx.globalAlpha = 0.85
      ctx.beginPath()
      ctx.arc(70, y - 10, Math.max(r, 3), 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = 1
      ctx.fillStyle = '#eef7f5'
      ctx.font = `500 28px ${UI}`
      ctx.fillText(name, 124, y - 14)
      ctx.fillStyle = '#93aaa8'
      ctx.font = `400 24px ${UI}`
      ctx.fillText(size, 124, y + 18)
    })
    ctx.fillStyle = '#6c8584'
    ctx.font = `400 18px ${UI}`
    ctx.fillText('1 µm = one thousandth of a millimetre', 44, h - 48)
  })

/** Title panel for the history wall (content arrives in Stage 8). */
export const historyTitleTexture = () =>
  canvasTexture('history-title', 1024, 160, (ctx, w, h) => {
    ctx.fillStyle = '#e9fffb'
    ctx.font = `600 64px ${UI}`
    ctx.textBaseline = 'middle'
    spaced(ctx, 'DISCOVERY WALL', 20, h * 0.4, 8)
    ctx.fillStyle = AMBER
    ctx.font = `italic 500 40px ${SERIF}`
    ctx.fillText('How we learned the invisible world exists', 20, h * 0.82)
  })

/** Soft round shadow used under the character and furniture. */
export const blobShadowTexture = () =>
  canvasTexture('blob', 128, 128, (ctx, w) => {
    const g = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2)
    g.addColorStop(0, 'rgba(0,0,0,0.55)')
    g.addColorStop(0.6, 'rgba(0,0,0,0.25)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, w)
  })

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 3) {
  const words = text.split(' ')
  let line = ''
  let lines = 0
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i]
    if (ctx.measureText(test).width > maxWidth && line) {
      if (lines === maxLines - 1) {
        ctx.fillText(`${line}…`, x, y + lines * lineHeight)
        return
      }
      ctx.fillText(line, x, y + lines * lineHeight)
      lines++
      line = words[i]
    } else line = test
  }
  ctx.fillText(line, x, y + lines * lineHeight)
}

/** One card on the Discovery Wall: year, initials, people and discovery. */
export const historyCardTexture = (entry, initials) =>
  canvasTexture(`history-card:${entry.id}`, 512, 350, (ctx, w, h) => {
    ctx.fillStyle = '#0e1c20'
    ctx.beginPath()
    ctx.roundRect(4, 4, w - 8, h - 8, 18)
    ctx.fill()
    ctx.strokeStyle = 'rgba(242,195,122,0.55)'
    ctx.lineWidth = 3
    ctx.stroke()
    // Initials in a portrait-style oval
    ctx.save()
    ctx.beginPath()
    ctx.ellipse(86, 118, 56, 70, 0, 0, Math.PI * 2)
    ctx.fillStyle = '#16282d'
    ctx.fill()
    ctx.strokeStyle = AMBER
    ctx.lineWidth = 3
    ctx.stroke()
    ctx.fillStyle = AMBER
    ctx.font = `italic 500 46px ${SERIF}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(initials, 86, 120)
    ctx.restore()
    ctx.textBaseline = 'alphabetic'
    ctx.fillStyle = AMBER
    ctx.font = `700 44px ${UI}`
    ctx.fillText(entry.year, 166, 78)
    ctx.fillStyle = '#eef7f5'
    ctx.font = `600 27px ${UI}`
    wrapText(ctx, entry.people.join(' & '), 166, 122, w - 190, 32, 2)
    ctx.fillStyle = '#9fb7b4'
    ctx.font = `500 26px ${UI}`
    wrapText(ctx, entry.title, 30, 238, w - 60, 34, 3)
  })
