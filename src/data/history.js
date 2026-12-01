// The Discovery Wall: how microorganisms were discovered.
//
// Portraits: only public-domain historical images, with source and licence,
// may be added (put the file in public/portraits/ and fill in `portrait`).
// None are bundled yet. No authentic portrait of Robert Hooke is known to exist,
// so his entry will never have one.

const OPENSTAX = (slug, label) => ({ label: `OpenStax Microbiology ${label}`, url: `https://openstax.org/books/microbiology/pages/${slug}` })
const ASM = { label: 'American Society for Microbiology: How microscopes made microbiology possible', url: 'https://asm.org/articles/2022/june/suddenly-i-see-how-microscopes-made-microbiology-p' }

export const HISTORY = [
  {
    id: 'hooke',
    year: '1665',
    people: ['Robert Hooke'],
    title: 'Micrographia',
    text: 'Hooke, an English scientist, published Micrographia, a book of detailed drawings made with his compound microscope. Looking at thin slices of cork, he saw tiny box-like compartments and called them “cells”.',
    significance: 'The book showed how much a microscope could reveal and gave biology the word “cell”, although Hooke was seeing only the empty walls of dead plant cells.',
    portrait: null,
    portraitNote: 'No authentic portrait of Robert Hooke is known to survive.',
    related: [{ label: 'Use the microscope', action: { type: 'microscope' } }],
    references: [OPENSTAX('3-2-foundations-of-modern-cell-theory', '3.2: Foundations of Modern Cell Theory'), ASM],
  },
  {
    id: 'leeuwenhoek',
    year: '1676',
    people: ['Antonie van Leeuwenhoek'],
    title: 'The first microorganisms',
    text: 'A Dutch cloth merchant who ground his own tiny lenses, van Leeuwenhoek built single-lens microscopes that magnified up to about 270 times. In a 1676 letter to the Royal Society in London he described “animalcules” swimming in water, and in a letter of 1683 he described bacteria scraped from his teeth.',
    significance: 'He was the first person to see and describe single-celled organisms, revealing a whole world of life too small for the eye. He is often called the father of microbiology.',
    portrait: null,
    related: [{ label: 'See Paramecium under the microscope', action: { type: 'slide', id: 'paramecium-wet' } }],
    references: [ASM, OPENSTAX('3-2-foundations-of-modern-cell-theory', '3.2: Foundations of Modern Cell Theory')],
  },
  {
    id: 'pasteur',
    year: '1857–1862',
    people: ['Louis Pasteur'],
    title: 'Microbes, fermentation and spontaneous generation',
    text: 'The French chemist Louis Pasteur showed that fermentation is carried out by living microorganisms such as yeast. With his swan-neck flask experiments (about 1859–1862) he showed that a boiled broth stays free of microbes unless microbes from the air can reach it, disproving the old idea that life arises spontaneously. He also developed pasteurisation: gentle heating to kill spoilage microbes.',
    significance: 'His work helped establish germ theory: the idea that microorganisms cause fermentation, spoilage and many diseases.',
    portrait: null,
    related: [{ label: 'View yeast in 3D', action: { type: 'specimen', id: 'yeast' } }],
    references: [OPENSTAX('3-1-spontaneous-generation', '3.1: Spontaneous Generation')],
  },
  {
    id: 'koch',
    year: '1876–1882',
    people: ['Robert Koch'],
    title: 'A specific microbe causes a specific disease',
    text: 'The German physician Robert Koch showed in 1876 that the bacterium Bacillus anthracis causes anthrax, and in 1882 he identified Mycobacterium tuberculosis as the cause of tuberculosis. He also introduced methods for growing bacteria in pure culture on solid media.',
    significance: 'His criteria for linking a microbe to a disease, known as Koch’s postulates, became a foundation of medical microbiology. He received the Nobel Prize in Physiology or Medicine in 1905.',
    portrait: null,
    related: [],
    references: [
      OPENSTAX('3-2-foundations-of-modern-cell-theory', '3.2: Foundations of Modern Cell Theory'),
      { label: 'The Nobel Prize: Robert Koch, 1905', url: 'https://www.nobelprize.org/prizes/medicine/1905/koch/facts/' },
    ],
  },
  {
    id: 'gram',
    year: '1884',
    people: ['Hans Christian Gram'],
    title: 'The Gram stain',
    text: 'Working in Berlin, the Danish physician Hans Christian Gram developed a staining method that colours some bacteria deep purple while others lose the dye. A pink counterstain, added later by others, made the second group easy to see.',
    significance: 'The Gram stain is still one of the first tests done on a bacterial sample. The result depends on the cell wall: thick peptidoglycan walls (Gram-positive) hold the purple dye.',
    portrait: null,
    related: [
      { label: 'Gram-positive slide (S. aureus)', action: { type: 'slide', id: 'saureus-gram' } },
      { label: 'Gram-negative slide (E. coli)', action: { type: 'slide', id: 'ecoli-gram' } },
    ],
    references: [OPENSTAX('2-4-staining-microscopic-specimens', '2.4: Staining Microscopic Specimens')],
  },
  {
    id: 'escherich',
    year: '1885',
    people: ['Theodor Escherich'],
    title: 'Describing E. coli',
    text: 'The German paediatrician Theodor Escherich studied bacteria in the faeces of infants and described a common rod-shaped species he called Bacterium coli commune.',
    significance: 'Renamed Escherichia coli in his honour, it became the most studied organism in biology and a workhorse of genetics and biotechnology.',
    portrait: null,
    related: [{ label: 'View E. coli in 3D', action: { type: 'specimen', id: 'ecoli' } }],
    references: [{ label: 'Blount ZD (2015). The unexhausted potential of E. coli. eLife', url: 'https://elifesciences.org/articles/05826' }],
  },
  {
    id: 'viruses',
    year: '1892–1898',
    people: ['Dmitri Ivanovsky', 'Martinus Beijerinck'],
    title: 'A new kind of infectious agent',
    text: 'Ivanovsky showed in 1892 that the cause of tobacco mosaic disease passes through filters fine enough to trap bacteria. In 1898 Beijerinck repeated the work and concluded it was a new kind of agent, a “contagium vivum fluidum” (contagious living fluid), which he called a virus.',
    significance: 'This was the discovery of viruses: agents far smaller than bacteria that can only multiply inside living cells.',
    portrait: null,
    related: [{ label: 'View bacteriophage T4 in 3D', action: { type: 'specimen', id: 't4' } }],
    references: [OPENSTAX('6-1-viruses', '6.1: Viruses')],
  },
  {
    id: 'phages',
    year: '1915–1917',
    people: ['Frederick Twort', 'Félix d’Hérelle'],
    title: 'Viruses that infect bacteria',
    text: 'Twort described in 1915 a transmissible agent that destroyed bacteria. In 1917 d’Hérelle independently discovered the same kind of agent and named it bacteriophage, “bacteria eater”.',
    significance: 'Phages became key tools of molecular biology and are being studied again today as treatments for antibiotic-resistant infections.',
    portrait: null,
    related: [{ label: 'View bacteriophage T4 in 3D', action: { type: 'specimen', id: 't4' } }],
    references: [OPENSTAX('6-1-viruses', '6.1: Viruses')],
  },
  {
    id: 'fleming',
    year: '1928',
    people: ['Alexander Fleming'],
    title: 'Penicillin',
    text: 'The Scottish bacteriologist Alexander Fleming noticed that a Penicillium mould growing on a culture plate had killed the staphylococci around it. He named the substance it produced penicillin.',
    significance: 'In the 1940s Howard Florey, Ernst Chain and their team turned penicillin into a mass-produced medicine, and antibiotics have since saved many millions of lives. Fleming, Florey and Chain shared the 1945 Nobel Prize in Physiology or Medicine.',
    portrait: null,
    related: [{ label: 'View S. aureus in 3D', action: { type: 'specimen', id: 'saureus' } }],
    references: [
      OPENSTAX('14-1-history-of-chemotherapy-and-antimicrobial-discovery', '14.1: History of Chemotherapy and Antimicrobial Discovery'),
      { label: 'The Nobel Prize in Physiology or Medicine 1945', url: 'https://www.nobelprize.org/prizes/medicine/1945/summary/' },
    ],
  },
  {
    id: 'ruska',
    year: '1931',
    people: ['Ernst Ruska', 'Max Knoll'],
    title: 'The electron microscope',
    text: 'Ruska and Knoll built the first electron microscope, which focuses beams of electrons with magnetic lenses instead of light with glass lenses. Electrons have a far shorter wavelength than visible light, so later instruments could resolve detail about a thousand times finer than a light microscope.',
    significance: 'It made viruses visible: the first electron microscope images of a virus (tobacco mosaic virus) were published in 1939. Ruska received the Nobel Prize in Physics in 1986.',
    portrait: null,
    related: [
      { label: 'View bacteriophage T4 in 3D', action: { type: 'specimen', id: 't4' } },
      { label: 'Try the T4 slide in a light microscope', action: { type: 'slide', id: 't4-lysate' } },
    ],
    references: [ASM, { label: 'The Nobel Prize in Physics 1986', url: 'https://www.nobelprize.org/prizes/physics/1986/summary/' }],
  },
]

/** Surname initials, e.g. "IB" for Ivanovsky and Beijerinck. */
export const initials = (entry) =>
  entry.people
    .map((p) => p.split(' ').at(-1).replace(/^d’/, '')[0].toUpperCase())
    .join('')
