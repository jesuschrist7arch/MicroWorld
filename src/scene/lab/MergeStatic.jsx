import { useLayoutEffect, useRef } from 'react'
import { Matrix4, Mesh } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Performance helper for things that never move (furniture, glassware, walls).
//
// Every separate mesh costs one "draw call": a round trip between the CPU and
// GPU each frame. Phones handle a few hundred, but fewer is smoother. After the
// children mount, this combines all meshes that look the same (same material
// settings) into one mesh each, and hides the originals.
//
// Don't wrap anything that animates: merged copies won't follow it.

const KEEP = ['position', 'normal', 'uv']

function materialKey(m) {
  return [
    m.type,
    m.color?.getHexString(),
    m.emissive?.getHexString(),
    m.emissiveIntensity,
    m.roughness,
    m.metalness,
    m.opacity,
    m.transparent,
    m.side,
    m.depthWrite,
    m.blending,
    m.toneMapped,
    m.map?.uuid,
  ].join('|')
}

export default function MergeStatic({ children }) {
  const ref = useRef()

  useLayoutEffect(() => {
    const root = ref.current
    root.updateWorldMatrix(true, true)
    const toLocal = new Matrix4().copy(root.matrixWorld).invert()
    const buckets = new Map()
    const hidden = []

    root.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || Array.isArray(o.material) || !o.visible) return
      // Only merge geometry with the standard attributes, so all pieces line up.
      if (!KEEP.every((name) => o.geometry.attributes[name])) return
      const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone())
      for (const name of Object.keys(g.attributes)) if (!KEEP.includes(name)) g.deleteAttribute(name)
      g.applyMatrix4(new Matrix4().multiplyMatrices(toLocal, o.matrixWorld))
      const key = materialKey(o.material)
      if (!buckets.has(key)) buckets.set(key, { material: o.material, geometries: [], renderOrder: o.renderOrder })
      buckets.get(key).geometries.push(g)
      o.visible = false
      hidden.push(o)
    })

    const merged = []
    for (const { material, geometries, renderOrder } of buckets.values()) {
      const geometry = mergeGeometries(geometries)
      geometries.forEach((g) => g.dispose())
      if (!geometry) continue
      const mesh = new Mesh(geometry, material)
      mesh.renderOrder = renderOrder
      mesh.matrixAutoUpdate = false
      root.add(mesh)
      merged.push(mesh)
    }

    return () => {
      merged.forEach((m) => {
        root.remove(m)
        m.geometry.dispose()
      })
      hidden.forEach((o) => (o.visible = true))
    }
  }, [])

  return <group ref={ref}>{children}</group>
}
