import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Color, ShaderMaterial, Vector2, Vector3 } from 'three'
import { useStore } from '../../state/store.js'
import { SLIDES_BY_ID } from '../../data/slides.js'
import { OBJECTIVES, blurUm, fieldOfViewUm, resolutionUm } from '../../data/optics.js'
import { eyepieceLayout } from '../../ui/microscope/layout.js'
import { fragmentShader, vertexShader } from './fieldShader.js'
import { stage, resetStage } from './viewState.js'

// The view down the microscope. A single full-screen shader draws the slide;
// see fieldShader.js. Drag to move the slide; scroll for fine focus.
export default function MicroscopeWorld() {
  const gl = useThree((s) => s.gl)
  // In the quiz the slide comes from the current question.
  const slideId = useStore((s) => (s.quiz ? s.quiz.questions[s.quiz.index].slideId : s.microscope.slideId))
  const mesh = useRef()

  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader,
        fragmentShader,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          uCenterPx: { value: new Vector2() },
          uFieldPx: { value: 500 },
          uUmPerPx: { value: 1 },
          uPan: { value: new Vector2() },
          uBlur: { value: 1 },
          uMinBlur: { value: 1 },
          uDark: { value: 0 },
          uKind: { value: 1 },
          uStain: { value: new Vector3(1, 1, 1) },
          uStainStrength: { value: 0 },
          uTime: { value: 0 },
          uSeed: { value: 0.37 },
        },
      }),
    [],
  )
  useEffect(() => () => material.dispose(), [material])

  // A new slide (or quiz question) starts in the middle.
  const questionIndex = useStore((s) => s.quiz?.index)
  useEffect(resetStage, [slideId, questionIndex])

  // Drag moves the slide under the lens; the mouse wheel turns the fine focus knob.
  useEffect(() => {
    const el = gl.domElement
    let last = null
    const down = (e) => {
      last = { id: e.pointerId, x: e.clientX, y: e.clientY }
      el.setPointerCapture?.(e.pointerId)
    }
    const move = (e) => {
      if (!last || e.pointerId !== last.id) return
      const umPerCssPx = material.uniforms.uUmPerPx.value * gl.getPixelRatio()
      stage.x -= (e.clientX - last.x) * umPerCssPx
      stage.y += (e.clientY - last.y) * umPerCssPx
      last.x = e.clientX
      last.y = e.clientY
    }
    const up = () => (last = null)
    const wheel = (e) => {
      e.preventDefault()
      const { microscope, setMicroscope } = useStore.getState()
      setMicroscope({ focus: Math.max(-60, Math.min(60, microscope.focus - e.deltaY * 0.01)) })
    }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    el.addEventListener('wheel', wheel, { passive: false })
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      el.removeEventListener('wheel', wheel)
    }
  }, [gl, material])

  const stainColor = useMemo(() => new Color(), [])

  useFrame(({ size, clock }, dt) => {
    const { microscope: m, quiz } = useStore.getState()
    const slide = SLIDES_BY_ID[quiz ? quiz.questions[quiz.index].slideId : m.slideId]
    const objective = OBJECTIVES[m.objective]
    const dpr = gl.getPixelRatio()
    const layout = eyepieceLayout(size.width, size.height)
    const u = mesh.current.material.uniforms

    u.uCenterPx.value.set(layout.cx * dpr, (size.height - layout.cy) * dpr)
    u.uFieldPx.value = layout.d * dpr
    u.uUmPerPx.value = fieldOfViewUm(objective) / m.zoom / (layout.d * dpr)
    u.uPan.value.set(stage.x, stage.y)
    u.uMinBlur.value = resolutionUm(objective) * 0.5
    u.uBlur.value = blurUm(objective, m.focus - m.focalPlane)
    u.uDark.value += ((m.dark ? 1 : 0) - u.uDark.value) * Math.min(1, dt * 8) // smooth switch
    u.uKind.value = slide.kind
    stainColor.set(slide.stain)
    u.uStain.value.set(stainColor.r, stainColor.g, stainColor.b)
    u.uStainStrength.value = slide.stainStrength
    u.uTime.value = clock.elapsedTime
  })

  return (
    <>
      <color attach="background" args={['#000000']} />
      <mesh ref={mesh} frustumCulled={false} material={material}>
        <planeGeometry args={[2, 2]} />
      </mesh>
    </>
  )
}
