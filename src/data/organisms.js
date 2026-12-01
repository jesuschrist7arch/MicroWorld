// Scientific information for each organism.
//
// Rules for this file:
//  - Statements are established facts unless marked `simplified: true`. Those
//    are shortened for learning, and the interface labels them as simplified.
//  - Where good sources disagree (sizes, recently revised classifications),
//    the text says so.
//  - `modelNotes` describe how the 3D model differs from the real organism.
//  - Every profile lists references.

const s = (text) => ({ text, simplified: true })

export const GROUPS = {
  bacteria: {
    label: 'Bacteria',
    color: '#5fe0cc',
    blurb: 'Single cells without a nucleus. Their DNA sits in the cytoplasm.',
  },
  viruses: {
    label: 'Viruses',
    color: '#f28f8f',
    blurb: 'Not cells: genetic material in a protein coat, which can only multiply inside a host cell.',
  },
  fungi: {
    label: 'Fungi',
    color: '#f2c37a',
    blurb: 'Eukaryotes (cells with a nucleus) that absorb food from their surroundings. Yeasts are single-celled fungi.',
  },
  protozoa: {
    label: 'Protozoa',
    color: '#a99cf2',
    blurb: '“Protozoa” is an informal name for single-celled eukaryotes that feed on other organisms. It is not a single branch of the tree of life.',
  },
  algae: {
    label: 'Microscopic algae',
    color: '#8fdc7a',
    blurb: '“Algae” is an informal name for photosynthetic organisms that are not land plants. Many are single cells.',
  },
}

export const GROUP_ORDER = ['bacteria', 'viruses', 'fungi', 'protozoa', 'algae']

const OPENSTAX = { label: 'OpenStax Microbiology (free textbook)', url: 'https://openstax.org/details/books/microbiology' }

export const ORGANISMS = {
  ecoli: {
    id: 'ecoli',
    group: 'bacteria',
    scientificName: 'Escherichia coli',
    commonName: 'E. coli',
    descriptor: 'Rod-shaped, Gram-negative bacterium',
    size: 'Typically about 2 µm long and 0.25–1 µm wide',
    slideId: 'ecoli-gram',
    classification: [
      ['Domain', 'Bacteria'],
      ['Phylum', 'Pseudomonadota (formerly Proteobacteria)'],
      ['Class', 'Gammaproteobacteria'],
      ['Order', 'Enterobacterales'],
      ['Family', 'Enterobacteriaceae'],
      ['Genus', 'Escherichia'],
      ['Species', 'E. coli'],
    ],
    characteristics: [
      { text: 'Gram-negative: a thin peptidoglycan cell wall sits between an inner and an outer membrane.' },
      { text: 'Facultative anaerobe: it can grow with or without oxygen.' },
      { text: 'Many strains swim using several flagella spread over the cell surface.' },
      { text: 'One of the most studied organisms in biology, used as a “model organism” in genetics and biotechnology.' },
    ],
    habitat: [
      { text: 'The lower intestine of humans and other warm-blooded animals.' },
      { text: 'Because it lives in the gut, finding E. coli in water is used as a sign of faecal contamination.' },
    ],
    structure: [
      { text: 'No nucleus: a single circular chromosome is packed into a region called the nucleoid.' },
      { text: 'Bacterial (70S) ribosomes make proteins in the cytoplasm.' },
      { text: 'Fimbriae (short pili) help it stick to surfaces such as the gut lining.' },
      s('Bacteria are often described as having no organelles. That is a simplification: some have protein-shelled compartments, but none have membrane-bound organelles like a nucleus or mitochondria.'),
    ],
    reproduction: [
      { text: 'Binary fission: the cell copies its chromosome, grows longer, builds a dividing wall (septum) across the middle and splits into two identical daughter cells.' },
      { text: 'Under optimal laboratory conditions a cell can divide in as little as 20 minutes.' },
      { text: 'It does not reproduce sexually, but bacteria can exchange genes by conjugation, transformation and transduction (via phages).' },
    ],
    facts: [
      { text: 'First described in 1885 by the paediatrician Theodor Escherich, who called it Bacterium coli commune. It was later renamed in his honour.' },
      { text: 'Most strains are harmless. Some, such as O157:H7, can cause serious food poisoning.' },
      { text: 'The genome of the widely used lab strain K-12 is about 4.6 million base pairs long. Escherich’s original strain is larger, about 5.1 million.' },
      { text: 'Human insulin made by genetically engineered E. coli was approved for medical use in 1982, the first such drug.' },
    ],
    modelNotes: [
      'Colours are artificial. Unstained bacteria look almost colourless under a light microscope.',
      'A real cell holds tens of thousands of ribosomes; the model shows a few hundred, drawn slightly larger than life so they stay visible.',
      'The number, length and placement of flagella and fimbriae vary between strains and conditions; the model shows a typical arrangement.',
    ],
    references: [
      { label: 'Blount ZD (2015). The unexhausted potential of E. coli. eLife 4:e05826', url: 'https://elifesciences.org/articles/05826' },
      { label: 'OpenStax Microbiology 9.1: How Microbes Grow', url: 'https://openstax.org/books/microbiology/pages/9-1-how-microbes-grow' },
      { label: 'CDC: E. coli (Escherichia coli)', url: 'https://www.cdc.gov/ecoli/' },
    ],
  },

  saureus: {
    id: 'saureus',
    group: 'bacteria',
    scientificName: 'Staphylococcus aureus',
    commonName: 'Golden staph',
    descriptor: 'Spherical, Gram-positive bacterium in grape-like clusters',
    size: 'About 1 µm across (sources give 0.5–1.5 µm)',
    slideId: 'saureus-gram',
    classification: [
      ['Domain', 'Bacteria'],
      ['Phylum', 'Bacillota (formerly Firmicutes)'],
      ['Class', 'Bacilli'],
      ['Order', 'Caryophanales (recently revised; older sources say Bacillales)'],
      ['Family', 'Staphylococcaceae'],
      ['Genus', 'Staphylococcus'],
      ['Species', 'S. aureus'],
    ],
    characteristics: [
      { text: 'Gram-positive: a thick peptidoglycan cell wall outside a single membrane holds the purple crystal violet stain.' },
      { text: 'Non-motile: it has no flagella and does not form spores.' },
      { text: 'Facultative anaerobe: it can grow with or without oxygen.' },
      { text: 'Colonies are often golden-yellow, which gives the species its name: aureus means “golden”.' },
    ],
    habitat: [
      { text: 'The skin and nose of humans and other animals. About 30% of people carry it in their noses, usually without harm.' },
    ],
    structure: [
      { text: 'A thick cell wall of peptidoglycan and teichoic acids surrounds the cell membrane.' },
      { text: 'No nucleus: a circular chromosome lies in the cytoplasm with 70S ribosomes.' },
      { text: 'Many strains also have a polysaccharide capsule outside the wall.' },
    ],
    reproduction: [
      { text: 'Binary fission. Each new division plane is at right angles to the previous one, and the daughter cells stay attached, building up irregular, grape-like clusters.' },
    ],
    facts: [
      { text: 'Staphylococcus comes from Greek: staphylē, “bunch of grapes”, and kokkos, “berry”.' },
      { text: 'In 1928 Alexander Fleming noticed that a Penicillium mould had stopped staphylococci growing on a culture plate. This led to penicillin.' },
      { text: 'MRSA (methicillin-resistant S. aureus) is a group of strains resistant to many common antibiotics.' },
      { text: 'It can cause infections ranging from boils to serious bloodstream infections, and some strains cause food poisoning through toxins.' },
    ],
    modelNotes: [
      'Colours are artificial. The purple matches the Gram stain, not the living cell.',
      'Real clusters are irregular and can contain many more cells.',
    ],
    references: [
      { label: 'CDC: Staphylococcus aureus Basics', url: 'https://www.cdc.gov/staphylococcus-aureus/about/index.html' },
      { label: 'LPSN: Family Staphylococcaceae (current classification)', url: 'https://lpsn.dsmz.de/family/staphylococcaceae' },
      OPENSTAX,
    ],
  },

  t4: {
    id: 't4',
    group: 'viruses',
    scientificName: 'Tequatrovirus T4',
    commonName: 'Bacteriophage T4',
    descriptor: 'A virus that infects E. coli',
    size: 'Head about 120 × 86 nm; whole particle roughly 0.2 µm long (tail estimates vary)',
    slideId: 't4-lysate',
    classification: [
      ['Realm', 'Duplodnaviria'],
      ['Phylum', 'Uroviricota'],
      ['Class', 'Caudoviricetes'],
      ['Family', 'Straboviridae (recently revised; older sources say Myoviridae)'],
      ['Genus', 'Tequatrovirus'],
      ['Species', 'Tequatrovirus T4 (formerly Escherichia virus T4)'],
    ],
    characteristics: [
      { text: 'Not a cell: it has no metabolism of its own and can only multiply inside a bacterium.' },
      { text: 'Its genome is double-stranded DNA, about 169,000 base pairs, packed inside the head.' },
      { text: 'It is far too small to see with a light microscope. Its structure is known from electron microscopy.' },
    ],
    habitat: [
      { text: 'Wherever its host E. coli lives, such as sewage and animal intestines.' },
    ],
    structure: [
      { text: 'Head (capsid): an elongated icosahedral protein shell holding the DNA.' },
      { text: 'Tail: a hollow tube inside a contractile sheath, ending in a baseplate.' },
      { text: 'Six long tail fibres recognise and grip the surface of the host cell.' },
    ],
    reproduction: [
      { text: 'Lytic cycle: the tail fibres attach to E. coli, the sheath contracts and drives the tail tube through the cell envelope, and the DNA is injected.' },
      { text: 'The host is taken over to copy phage DNA and build new heads and tails, which assemble into new phages.' },
      { text: 'About 30 minutes after infection at 37 °C, the cell bursts (lysis) and releases roughly 100–150 new phages.' },
    ],
    facts: [
      { text: 'Bacteriophage means “bacteria eater”. Phages are thought to be the most numerous biological entities on Earth.' },
      { text: 'T-even phages were central to early molecular biology. The Hershey–Chase experiment (1952), using the related phage T2, helped show that DNA carries genetic information.' },
      { text: 'Phages are being studied as treatments for antibiotic-resistant infections (phage therapy).' },
      s('Viruses are often called “not alive”. Biologists still debate exactly where to draw that line.'),
    ],
    modelNotes: [
      'Colours are artificial: viruses are far smaller than the wavelength of light and have no colour.',
      'Proportions follow published dimensions, but fine details of the proteins are simplified.',
    ],
    references: [
      { label: 'Miller ES et al. (2003). Bacteriophage T4 genome. Microbiol Mol Biol Rev 67:86–156', url: 'https://doi.org/10.1128/MMBR.67.1.86-156.2003' },
      { label: 'ICTV: Realm Duplodnaviria (current classification)', url: 'https://ictv.global/node/3211' },
      OPENSTAX,
    ],
  },

  yeast: {
    id: 'yeast',
    group: 'fungi',
    scientificName: 'Saccharomyces cerevisiae',
    commonName: "Baker's yeast",
    descriptor: 'Single-celled fungus that reproduces by budding',
    size: 'Oval cells about 5–10 µm across',
    slideId: 'yeast-wet',
    classification: [
      ['Domain', 'Eukaryota'],
      ['Kingdom', 'Fungi'],
      ['Phylum', 'Ascomycota'],
      ['Class', 'Saccharomycetes'],
      ['Order', 'Saccharomycetales'],
      ['Family', 'Saccharomycetaceae'],
      ['Genus', 'Saccharomyces'],
      ['Species', 'S. cerevisiae'],
    ],
    characteristics: [
      { text: 'A eukaryote: its DNA is inside a nucleus, and it has organelles such as mitochondria and a large vacuole.' },
      { text: 'When oxygen is scarce it ferments sugar into ethanol and carbon dioxide. The gas makes bread rise and the ethanol is the alcohol in beer and wine.' },
      { text: 'Its cell wall is made mainly of glucans and mannoproteins, with some chitin.' },
    ],
    habitat: [
      { text: 'Sugary natural surfaces such as fruit skins, flowers and tree sap.' },
      { text: 'Domesticated for thousands of years for baking and brewing.' },
    ],
    structure: [
      { text: 'Cell wall and cell membrane around the cytoplasm.' },
      { text: 'Nucleus containing 16 chromosomes.' },
      { text: 'A large vacuole for storage and recycling, and mitochondria for respiration.' },
      { text: 'Bud scars: rings left on the mother cell’s wall each time a bud separates.' },
    ],
    reproduction: [
      { text: 'Asexual budding: a small bud grows out of the mother cell, receives one of the two nuclei after mitosis, and separates, leaving a bud scar.' },
      { text: 'Sexual: when starved, diploid cells undergo meiosis and form four spores. Haploid cells of opposite mating types can fuse to form a diploid again.' },
    ],
    facts: [
      { text: 'In 1996 it became the first eukaryote to have its whole genome sequenced: about 12 million base pairs and roughly 6,000 genes.' },
      { text: 'Counting bud scars shows how many times a mother cell has divided.' },
      { text: 'Louis Pasteur showed in the 1850s–60s that fermentation is carried out by living yeast cells.' },
    ],
    modelNotes: [
      'Colours are artificial. Organelles are shown larger and fewer than in a real cell so they can be seen.',
    ],
    references: [
      { label: 'Goffeau A et al. (1996). Life with 6000 genes. Science 274:546–567', url: 'https://pubmed.ncbi.nlm.nih.gov/8849441/' },
      { label: 'NHGRI: 1996 – Yeast genome sequenced', url: 'https://www.genome.gov/10000510' },
      { label: 'Saccharomyces Genome Database', url: 'https://www.yeastgenome.org/' },
    ],
  },

  paramecium: {
    id: 'paramecium',
    group: 'protozoa',
    scientificName: 'Paramecium caudatum',
    commonName: 'Slipper animalcule',
    descriptor: 'Single-celled ciliate that swims with thousands of cilia',
    size: 'About 170–330 µm long (sources differ), at the edge of what the naked eye can see',
    slideId: 'paramecium-wet',
    classification: [
      ['Domain', 'Eukaryota'],
      ['Supergroup', 'SAR'],
      ['Infrakingdom', 'Alveolata'],
      ['Phylum', 'Ciliophora (ciliates)'],
      ['Class', 'Oligohymenophorea'],
      ['Order', 'Peniculida'],
      ['Family', 'Parameciidae'],
      ['Genus', 'Paramecium'],
      ['Species', 'P. caudatum'],
    ],
    characteristics: [
      { text: 'Covered in thousands of cilia that beat in coordinated waves to drive it through the water.' },
      { text: 'Feeds mainly on bacteria, which cilia sweep into the oral groove.' },
      { text: 'Has two kinds of nucleus: a large macronucleus that runs everyday cell functions, and a small micronucleus that holds the germline used in sexual reproduction.' },
    ],
    habitat: [
      { text: 'Fresh water: ponds, ditches and still water with decaying matter, where bacteria are plentiful.' },
    ],
    structure: [
      { text: 'Pellicle: a flexible outer covering that keeps its slipper shape.' },
      { text: 'Oral groove leading to the cell mouth (cytostome); food is enclosed in food vacuoles and digested.' },
      { text: 'Two contractile vacuoles with radiating canals pump out the water that constantly enters from its freshwater surroundings.' },
      { text: 'Trichocysts: small structures under the surface that can fire threads, thought to help defend against predators.' },
    ],
    reproduction: [
      { text: 'Asexual: transverse binary fission, dividing across the middle into two cells.' },
      { text: 'Sexual: conjugation. Two compatible cells pair up and exchange micronuclear material, then separate. This creates new gene combinations rather than new cells.' },
    ],
    facts: [
      { text: 'Caudatum means “tailed”, after its narrower rear end.' },
      { text: 'When it bumps into something it reverses its cilia, backs away, turns and swims off in a new direction: the “avoiding reaction”.' },
      s('Its two contractile vacuoles fill and empty in turn, roughly every 10–20 seconds. The rate depends on the water around it.'),
    ],
    modelNotes: [
      'Colours are artificial. The model shows far fewer cilia than the thousands on a real cell, and they are drawn thicker than life.',
    ],
    references: [
      { label: 'Encyclopaedia Britannica: Paramecium', url: 'https://www.britannica.com/science/Paramecium' },
      OPENSTAX,
    ],
  },

  chlamydomonas: {
    id: 'chlamydomonas',
    group: 'algae',
    scientificName: 'Chlamydomonas reinhardtii',
    commonName: 'Green alga',
    descriptor: 'Single-celled green alga that swims with two flagella',
    size: 'About 10 µm long',
    slideId: 'chlamy-wet',
    classification: [
      ['Domain', 'Eukaryota'],
      ['Kingdom', 'Viridiplantae (green plants and green algae)'],
      ['Phylum', 'Chlorophyta'],
      ['Class', 'Chlorophyceae'],
      ['Order', 'Chlamydomonadales'],
      ['Family', 'Chlamydomonadaceae'],
      ['Genus', 'Chlamydomonas'],
      ['Species', 'C. reinhardtii'],
    ],
    characteristics: [
      { text: 'Photosynthetic: makes its own food from light, water and carbon dioxide.' },
      { text: 'Swims with two flagella at its front, which pull it through the water with a breaststroke-like motion.' },
      { text: 'An eyespot senses light, letting it swim towards or away from light (phototaxis).' },
    ],
    habitat: [
      { text: 'Soil and fresh water.' },
    ],
    structure: [
      { text: 'A single large, cup-shaped chloroplast fills much of the cell.' },
      { text: 'The pyrenoid, inside the chloroplast, concentrates carbon dioxide for the enzyme Rubisco.' },
      { text: 'The eyespot, a layer of carotenoid-rich granules in the chloroplast, sits near the cell’s equator.' },
      { text: 'A cell wall made mostly of glycoproteins (not cellulose), a nucleus, and two contractile vacuoles near the base of the flagella.' },
    ],
    reproduction: [
      { text: 'Asexual: inside the old cell wall, the cell divides by repeated mitosis into 2, 4, 8 or up to 16 daughter cells, which grow their own walls and flagella before hatching.' },
      { text: 'Sexual: when nitrogen runs short, cells become gametes of two mating types (plus and minus) that fuse to form a tough zygote.' },
    ],
    facts: [
      { text: 'Light-sensitive channel proteins (channelrhodopsins) found in Chlamydomonas became a key tool in optogenetics, a method for controlling nerve cells with light.' },
      { text: 'Its flagella are built like the cilia in human airways, so it is widely used to study cilia-related diseases.' },
    ],
    modelNotes: [
      'Colours are based on its real pigments (green chlorophyll, orange-red eyespot), but simplified.',
      'Internal structures are shown larger and more clearly separated than in a real cell.',
    ],
    references: [
      { label: 'Harris EH (2001). Chlamydomonas as a model organism. Annu Rev Plant Physiol Plant Mol Biol 52:363–406', url: 'https://doi.org/10.1146/annurev.arplant.52.1.363' },
      { label: 'Chlamydomonas Resource Center', url: 'https://www.chlamycollection.org/' },
      OPENSTAX,
    ],
  },
}

export const ORGANISM_LIST = GROUP_ORDER.flatMap((g) => Object.values(ORGANISMS).filter((o) => o.group === g))
