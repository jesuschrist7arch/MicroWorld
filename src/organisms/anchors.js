import { Vector3 } from 'three'
import { saureusCluster } from './layouts.js'

// Where each structure label points, in the model's own coordinates (µm, before
// the display magnification). Keys match the structure ids in data/structures.js
// and the part names each model highlights.

const outward = (c) => (c.lengthSq() > 1e-6 ? c.clone().normalize() : new Vector3(1, 0, 0))
const v = (x, y, z) => new Vector3(x, y, z)

const { centres: cocci } = saureusCluster(3, 9)
const last = cocci.length - 1

const scar = new Vector3(0.9, -0.25, 0.4).normalize()

export const ANCHORS = {
  ecoli: {
    outerMembrane: v(0.2, 0.95, 0.2),
    cellWall: v(-0.4, 0.75, 0.1),
    cellMembrane: v(0, -0.35, 0.36),
    cytoplasm: v(0.15, -0.85, -0.2),
    ribosomes: v(-0.2, 0.45, 0.15),
    nucleoid: v(0, 0.05, 0),
    flagella: v(0.3, -2.0, 0.2),
    fimbriae: v(-0.48, -0.55, -0.2),
  },
  saureus: {
    capsule: cocci[1].clone().addScaledVector(outward(cocci[1]), 0.57),
    cellWall: cocci[2].clone().addScaledVector(outward(cocci[2]), 0.5),
    cellMembrane: cocci[3].clone().addScaledVector(outward(cocci[3]), 0.44),
    nucleoid: cocci[4].clone(),
    ribosomes: cocci[5].clone().add(v(0.2, 0.15, 0.1)),
    septum: cocci[last].clone().add(v(0.35, 0, 0)),
  },
  t4: {
    head: v(0.04, 0.1, 0),
    dna: v(0, 0.075, 0),
    collar: v(0.018, 0.006, 0),
    sheath: v(0.013, -0.05, 0),
    baseplate: v(0.025, -0.105, 0),
    fibres: v(0.067, -0.065, 0.021),
  },
  yeast: {
    wall: v(2.5, -0.3, 0),
    membrane: v(-2.3, -0.6, 0.4),
    nucleus: v(0.2, 1.4, 0.1),
    vacuole: v(-0.25, -0.9, 0.15),
    mitochondria: v(1.3, -0.4, 1.2),
    bud: v(0.6, 3.9, 0.6),
    budScars: v(scar.x * 2.5, scar.y * 3.0, scar.z * 2.5),
  },
  paramecium: {
    pellicle: v(0, 70, 21),
    cilia: v(-36, 10, 0),
    oralGroove: v(18, 2, 0),
    foodVacuoles: v(6, -35, 4),
    macronucleus: v(-4, 6, 0),
    micronucleus: v(10, 18, 5),
    contractileVacuole: v(-14, 62, 6),
    trichocysts: v(0, -75, 13),
  },
  chlamydomonas: {
    wall: v(4.28, 0.8, 0),
    chloroplast: v(-2.6, -2.8, 1.2),
    pyrenoid: v(0, -3.2, 0),
    eyespot: v(3.6, 0.4, 0),
    nucleus: v(0, 2.0, 0),
    contractileVacuoles: v(0.9, 4.0, 0.7),
    flagella: v(0.45, 6.2, 0),
  },
}
