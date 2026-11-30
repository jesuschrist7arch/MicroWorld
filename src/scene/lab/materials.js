import { DoubleSide, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial } from 'three'
import { blobShadowTexture, cabinetTexture } from './textures.js'

// Materials shared by many objects. Creating each once (instead of per object)
// saves memory and lets the GPU reuse the same compiled shader.
let cached

export function labMaterials() {
  if (cached) return cached
  cached = {
    // Lab bench tops are traditionally black epoxy resin: tough and chemical-resistant.
    benchTop: new MeshStandardMaterial({ color: '#15191b', roughness: 0.35, metalness: 0.1 }),
    cabinet: new MeshStandardMaterial({ color: '#ffffff', map: cabinetTexture(), roughness: 0.6 }),
    cabinetSide: new MeshStandardMaterial({ color: '#b9c3c6', roughness: 0.6 }),
    steel: new MeshStandardMaterial({ color: '#b8c2c6', roughness: 0.3, metalness: 0.85 }),
    darkSteel: new MeshStandardMaterial({ color: '#3a4448', roughness: 0.45, metalness: 0.6 }),
    whitePlastic: new MeshStandardMaterial({ color: '#e6ebec', roughness: 0.45 }),
    blackPlastic: new MeshStandardMaterial({ color: '#1d2326', roughness: 0.5 }),
    glass: new MeshPhysicalMaterial({
      color: '#d9f3f0',
      roughness: 0.05,
      metalness: 0,
      transparent: true,
      opacity: 0.22,
      clearcoat: 1,
      depthWrite: false,
      side: DoubleSide,
    }),
    amberGlass: new MeshPhysicalMaterial({ color: '#7a4a16', roughness: 0.1, transparent: true, opacity: 0.75, clearcoat: 1 }),
    // Reagent bottles commonly have blue screw caps.
    blueCap: new MeshStandardMaterial({ color: '#2f6fd1', roughness: 0.5 }),
    tealGlow: new MeshBasicMaterial({ color: '#5fe0cc', toneMapped: false }),
    amberGlow: new MeshBasicMaterial({ color: '#f2c37a', toneMapped: false }),
    blob: new MeshBasicMaterial({ map: blobShadowTexture(), transparent: true, depthWrite: false }),
  }
  return cached
}
