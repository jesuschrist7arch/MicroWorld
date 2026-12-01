import { ORGANISMS } from './organisms.js'

// Identification quiz: look down the microscope at an unlabelled slide and
// pick the organism. Each organism is shown at a magnification where a trained
// eye could recognise it.
export const IDENTIFY = {
  ecoli: { slideId: 'ecoli-gram', objective: 3, clue: 'Tiny pink rods. Rod shape plus pink in a Gram stain means a Gram-negative bacillus. Each cell is about 2 µm long, so even at 1000× they look small.' },
  saureus: { slideId: 'saureus-gram', objective: 3, clue: 'Purple spheres in irregular, grape-like clusters: Gram-positive cocci. The clusters form because the cells divide in more than one plane.' },
  yeast: { slideId: 'yeast-wet', objective: 2, clue: 'Oval cells about 5–10 µm across, several times bigger than bacteria, and some have small buds: budding yeast.' },
  paramecium: { slideId: 'paramecium-wet', objective: 0, clue: 'Large slipper-shaped cells, around 200 µm long, visible even at 40×, swimming with a fringe of cilia.' },
  chlamydomonas: { slideId: 'chlamy-wet', objective: 2, clue: 'Small green cells about 10 µm long with two flagella at the front. The green comes from chlorophyll; look for the red eyespot at high power.' },
}

export const CONCEPT_QUESTION = {
  kind: 'concept',
  slideId: 't4-lysate',
  objective: 3,
  prompt: 'This slide holds millions of bacteriophage T4 particles. Why can’t you see any?',
  options: [
    'They are smaller than a light microscope can resolve',
    'The slide hasn’t been stained',
    'Viruses are invisible because they are transparent',
    'The magnification needs to be set higher',
  ],
  correct: 0,
  explanation: 'A T4 particle is about 0.2 µm long, at or below the roughly 0.2 µm resolution limit of the best light microscopes, so it can’t be resolved. More magnification only enlarges the blur. Viruses are studied with electron microscopes.',
}

const shuffle = (list) => {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** A new round: every visible organism once (random order), then the concept question. */
export function buildQuiz() {
  const ids = Object.keys(IDENTIFY)
  const questions = shuffle(ids).map((id) => {
    const others = shuffle(ids.filter((o) => o !== id)).slice(0, 3)
    const options = shuffle([id, ...others])
    return {
      kind: 'identify',
      organismId: id,
      slideId: IDENTIFY[id].slideId,
      objective: IDENTIFY[id].objective,
      dark: Math.random() < 0.3,
      prompt: 'What organism is on this slide?',
      options: options.map((o) => `${ORGANISMS[o].scientificName} (${ORGANISMS[o].commonName})`),
      correct: options.indexOf(id),
      explanation: IDENTIFY[id].clue,
    }
  })
  return [...questions, { ...CONCEPT_QUESTION, dark: false }]
}
