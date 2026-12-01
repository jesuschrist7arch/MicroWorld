// Prepared slides in the microscope's slide tray.
// `kind` selects how the eyepiece shader draws the specimen.
// Gram stain: Gram-positive cells keep the purple crystal violet dye;
// Gram-negative cells lose it and take up the pink-red safranin counterstain.

export const SLIDES = [
  {
    id: 'ecoli-gram',
    organismId: 'ecoli',
    label: 'Escherichia coli',
    preparation: 'Gram stain',
    kind: 1,
    stain: '#d8577a', // safranin pink: Gram-negative
    stainStrength: 0.85,
    live: false,
    note: 'Gram-negative rods stain pink. Even at 1000× each cell is only about 2 µm long: bacteria are near the limit of what a light microscope can show.',
  },
  {
    id: 'saureus-gram',
    organismId: 'saureus',
    label: 'Staphylococcus aureus',
    preparation: 'Gram stain',
    kind: 2,
    stain: '#6a3fb4', // crystal violet purple: Gram-positive
    stainStrength: 0.9,
    live: false,
    note: 'Gram-positive spheres (cocci) stain purple and form grape-like clusters, because the cells divide in more than one plane and stay together.',
  },
  {
    id: 'yeast-wet',
    organismId: 'yeast',
    label: 'Saccharomyces cerevisiae',
    preparation: 'Wet mount, unstained',
    kind: 3,
    stain: '#ffffff',
    stainStrength: 0,
    live: true,
    note: 'Oval yeast cells, some with buds. Unstained cells are pale in bright-field: try dark-field to see them more clearly.',
  },
  {
    id: 'paramecium-wet',
    organismId: 'paramecium',
    label: 'Paramecium caudatum',
    preparation: 'Wet mount, live',
    kind: 4,
    stain: '#ffffff',
    stainStrength: 0,
    live: true,
    note: 'Slipper-shaped ciliates, large enough to see at 40× total magnification. They swim by beating thousands of cilia.',
  },
  {
    id: 'chlamy-wet',
    organismId: 'chlamydomonas',
    label: 'Chlamydomonas reinhardtii',
    preparation: 'Wet mount, live',
    kind: 5,
    stain: '#ffffff',
    stainStrength: 0,
    live: true,
    note: 'Single-celled green algae. The green colour is real: it comes from chlorophyll in the cup-shaped chloroplast. At high power, look for two flagella and the red eyespot.',
  },
  {
    id: 't4-lysate',
    organismId: 't4',
    label: 'Bacteriophage T4',
    preparation: 'Phage suspension',
    kind: 0,
    stain: '#ffffff',
    stainStrength: 0,
    live: false,
    note: 'Nothing to see, and that is the lesson: T4 particles are about 0.2 µm long, at or below the resolution limit of any light microscope. Viruses are studied with electron microscopes.',
  },
]

export const SLIDES_BY_ID = Object.fromEntries(SLIDES.map((s) => [s.id, s]))
