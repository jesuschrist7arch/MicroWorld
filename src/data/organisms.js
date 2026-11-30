// Scientific information for each organism.
//
// Rules for this file:
//  - Only well-established facts go in `facts`.
//  - Anything we simplify for teaching is written in `modelNotes`, and the
//    interface labels it as a simplification.
//  - Full profiles and references are added in Stage 3.

export const GROUPS = {
  bacteria: { label: 'Bacteria', color: '#5fe0cc' },
  viruses: { label: 'Viruses', color: '#f28f8f' },
  fungi: { label: 'Fungi', color: '#f2c37a' },
  protozoa: { label: 'Protozoa', color: '#a99cf2' },
  algae: { label: 'Microscopic algae', color: '#8fdc7a' },
}

export const ORGANISMS = {
  ecoli: {
    id: 'ecoli',
    group: 'bacteria',
    scientificName: 'Escherichia coli',
    shortName: 'E. coli',
    descriptor: 'Rod-shaped, Gram-negative bacterium',

    facts: [
      { label: 'Size', value: 'Typically about 2 µm long and 0.25–1 µm wide' },
      { label: 'Found in', value: 'The lower intestine of humans and other warm-blooded animals' },
      { label: 'Notable', value: 'Most strains are harmless; some cause food poisoning and other infections' },
    ],

    // Structures this model shows. Stage 4 turns these into selectable labels.
    modelFeatures: [
      'Cell envelope (outer membrane, thin cell wall, inner membrane)',
      'Cytoplasm with ribosomes',
      'Nucleoid (the coiled chromosome)',
      'Flagella for swimming',
      'Fimbriae (short hair-like attachment fibres)',
    ],

    modelNotes: [
      'Colours are artificial. Unstained bacteria look almost colourless under a light microscope.',
      'A real cell holds tens of thousands of ribosomes; the model shows a few hundred, drawn slightly larger than life so they stay visible.',
      'The number, length and placement of flagella and fimbriae vary between strains and conditions; the model shows a typical arrangement.',
    ],
  },
}
