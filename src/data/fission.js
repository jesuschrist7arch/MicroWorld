// Binary fission in E. coli, in five stages. `start`/`end` are positions on the
// animation timeline (0–1). Reference: OpenStax Microbiology 9.1, How Microbes Grow.

export const FISSION_STAGES = [
  {
    id: 'growth',
    name: 'Cell growth',
    start: 0,
    end: 0.22,
    text: 'The cell takes in nutrients, makes more proteins and ribosomes, and grows. New membrane and cell wall are added as its envelope expands.',
  },
  {
    id: 'replication',
    name: 'DNA replication',
    start: 0.22,
    end: 0.45,
    text: 'Copying starts at one site on the circular chromosome, the origin of replication, and runs in both directions around the circle until the whole chromosome is copied. The two copies begin to move apart.',
  },
  {
    id: 'elongation',
    name: 'Cell elongation',
    start: 0.45,
    end: 0.62,
    text: 'The cell keeps lengthening, and the two chromosomes end up in opposite halves of the cell.',
  },
  {
    id: 'septum',
    name: 'Septum formation',
    start: 0.62,
    end: 0.82,
    text: 'A ring of the protein FtsZ, the Z ring, assembles around the middle of the cell. It recruits other proteins that build new membrane and cell wall inwards, forming a dividing wall: the septum.',
  },
  {
    id: 'separation',
    name: 'Separation',
    start: 0.82,
    end: 1,
    text: 'The septum closes and splits, leaving two genetically identical daughter cells, each with a complete chromosome. Each can now grow and divide again.',
  },
]

export const FISSION_NOTES = [
  {
    text: 'In real cells these steps overlap. In fast-growing E. coli a new round of DNA replication can even start before the previous division has finished.',
  },
  {
    text: 'Under ideal lab conditions E. coli can divide every 20 minutes. At that rate one cell would become over a million (2²⁰) in under 7 hours, but in reality nutrients run out long before.',
  },
  { text: 'Flagella and fimbriae are left out of this model so the division is easier to see.', simplified: true },
]

// One full cycle on screen, in seconds at 1× speed (a real cycle takes about 20 minutes or more).
export const FISSION_SECONDS = 32
export const REAL_CYCLE_MINUTES = 20

export const stageAt = (t) => FISSION_STAGES.find((s) => t >= s.start && t < s.end) ?? FISSION_STAGES.at(-1)
