// Structures you can select on each 3D model. Ids match the parts each model
// highlights. Statements are established facts unless marked `simplified`.

export const STRUCTURES = {
  ecoli: [
    { id: 'outerMembrane', name: 'Outer membrane', text: 'The outermost layer of Gram-negative bacteria. Its outer face is covered in lipopolysaccharide, which protects the cell and keeps out many antibiotics.' },
    { id: 'cellWall', name: 'Cell wall', text: 'A thin mesh of peptidoglycan (sugars cross-linked by short chains of amino acids) between the two membranes. It gives the cell its rod shape and stops it bursting.' },
    { id: 'cellMembrane', name: 'Cell membrane', text: 'The inner membrane: a phospholipid bilayer that controls what enters and leaves the cytoplasm. Bacteria have no mitochondria, so respiration happens here.' },
    { id: 'cytoplasm', name: 'Cytoplasm', text: 'A crowded, gel-like solution of water, proteins and other molecules, where most of the cell’s chemical reactions happen.' },
    { id: 'ribosomes', name: 'Ribosomes', text: 'Build proteins by reading messenger RNA. Bacterial 70S ribosomes, about 20–25 nm across, differ from ours, which is why some antibiotics can target them.' },
    { id: 'nucleoid', name: 'Nucleoid', text: 'The region holding the single circular chromosome. Unlike a nucleus, it has no membrane around it.' },
    { id: 'flagella', name: 'Flagella', text: 'Long helical filaments turned by rotary motors in the cell envelope. Turning one way bundles them and drives the cell forward; reversing makes it tumble and change direction.' },
    { id: 'fimbriae', name: 'Fimbriae', text: 'Short, thin hair-like fibres that help the cell stick to surfaces, such as the lining of the gut or urinary tract.' },
  ],
  saureus: [
    { id: 'capsule', name: 'Capsule', text: 'A slimy polysaccharide layer outside the wall in many strains. It helps the bacterium avoid being engulfed by white blood cells.' },
    { id: 'cellWall', part: 'wall', name: 'Cell wall', text: 'A thick layer of peptidoglycan with teichoic acids. Its thickness holds crystal violet dye, so the cells stain purple: they are Gram-positive.' },
    { id: 'cellMembrane', part: 'membrane', name: 'Cell membrane', text: 'A single membrane beneath the wall controls what enters and leaves the cell. Gram-positive bacteria have no outer membrane.' },
    { id: 'nucleoid', name: 'Nucleoid', text: 'The circular chromosome, coiled in the cytoplasm without a nuclear membrane.' },
    { id: 'ribosomes', name: 'Ribosomes', text: '70S ribosomes that make the cell’s proteins.' },
    { id: 'septum', name: 'Division septum', text: 'A new wall growing across a dividing cell. The daughter cells stay attached and the next division is at right angles, which builds grape-like clusters.' },
  ],
  t4: [
    { id: 'head', name: 'Head (capsid)', text: 'An elongated icosahedral protein shell about 120 nm long that protects the genome.' },
    { id: 'dna', name: 'DNA genome', text: 'About 169,000 base pairs of double-stranded DNA, packed very tightly into the head.' },
    { id: 'collar', name: 'Neck and collar', text: 'Join the head to the tail. Fine whiskers attached to the collar help the long tail fibres attach during assembly.' },
    { id: 'sheath', name: 'Contractile sheath', text: 'Rings of protein around a hollow tail tube. On landing, the sheath contracts and drives the tube through the bacterial envelope, like a syringe.' },
    { id: 'baseplate', name: 'Baseplate', text: 'A hexagonal hub at the end of the tail. When the tail fibres grip a host, the baseplate changes shape and triggers the sheath to contract.' },
    { id: 'fibres', name: 'Tail fibres', text: 'Six long, kinked fibres that recognise specific molecules on the surface of E. coli, so the phage attaches only to suitable hosts.' },
  ],
  yeast: [
    { id: 'wall', name: 'Cell wall', text: 'Made mainly of glucans and mannoproteins, with some chitin. It shapes the cell and stops it bursting.' },
    { id: 'membrane', name: 'Cell membrane', text: 'Controls what enters and leaves. It contains ergosterol rather than the cholesterol in our cells, which is why many antifungal drugs target ergosterol.' },
    { id: 'nucleus', name: 'Nucleus', text: 'Holds 16 chromosomes inside a double membrane. In yeast the nuclear envelope stays intact during mitosis, and the dividing nucleus stretches through the neck into the bud.' },
    { id: 'vacuole', name: 'Vacuole', text: 'A large compartment for storage and for breaking down unwanted material: a combined storeroom and recycling centre.', simplified: true },
    { id: 'mitochondria', name: 'Mitochondria', text: 'Release energy from food by aerobic respiration. When oxygen is scarce, yeast relies on fermentation instead.' },
    { id: 'bud', name: 'Bud', part: 'wall', text: 'A daughter cell growing out of the mother. It receives a nucleus and organelles before it separates.' },
    { id: 'budScars', name: 'Bud scars', text: 'Chitin-rich rings left on the mother cell’s wall each time a bud separates. Counting them shows how many times the cell has divided.' },
  ],
  paramecium: [
    { id: 'pellicle', name: 'Pellicle', text: 'A flexible but firm outer covering of membranes and support structures that keeps the slipper shape.' },
    { id: 'cilia', name: 'Cilia', text: 'Thousands of short hair-like projections. They beat in coordinated (metachronal) waves to swim and to sweep food into the oral groove.' },
    { id: 'oralGroove', name: 'Oral groove', text: 'A channel along one side, lined with cilia that sweep bacteria and other food towards the cell mouth (cytostome).' },
    { id: 'foodVacuoles', name: 'Food vacuoles', text: 'Membrane bubbles that form around food at the cell mouth. Enzymes digest the food as the vacuoles travel around the cell.' },
    { id: 'macronucleus', name: 'Macronucleus', text: 'A large nucleus with many copies of the genes needed for everyday life: growth, feeding and metabolism.' },
    { id: 'micronucleus', name: 'Micronucleus', text: 'A small nucleus holding the germline DNA. It is used in conjugation (sexual reproduction) and gives rise to new macronuclei.' },
    { id: 'contractileVacuole', name: 'Contractile vacuoles', text: 'Two star-shaped organelles. Radiating canals collect excess water, which is then pumped out, stopping the cell bursting in fresh water.' },
    { id: 'trichocysts', name: 'Trichocysts', text: 'Small capsules under the surface that can shoot out long threads. They are thought to help defend against predators.' },
  ],
  chlamydomonas: [
    { id: 'wall', name: 'Cell wall', text: 'Made mostly of glycoproteins rich in the amino acid hydroxyproline, not cellulose as in land plants.' },
    { id: 'chloroplast', name: 'Chloroplast', text: 'One large, cup-shaped chloroplast where photosynthesis happens, using chlorophyll to capture light.' },
    { id: 'pyrenoid', name: 'Pyrenoid', text: 'A dense region of the chloroplast packed with the enzyme Rubisco. It concentrates carbon dioxide so Rubisco fixes carbon more efficiently.' },
    { id: 'eyespot', name: 'Eyespot', text: 'Layers of orange-red carotenoid granules beside light-sensitive proteins (channelrhodopsins). Together they tell the cell which direction light is coming from.' },
    { id: 'nucleus', name: 'Nucleus', text: 'Contains the chromosomes. For most of its life C. reinhardtii is haploid: it has one copy of each chromosome.' },
    { id: 'contractileVacuoles', name: 'Contractile vacuoles', text: 'Two small vacuoles near the base of the flagella that fill with excess water and pump it out.' },
    { id: 'flagella', name: 'Flagella', text: 'Two whip-like flagella with the same “9 + 2” arrangement of microtubules as the cilia in human airways. They beat like a breaststroke to pull the cell forward.' },
  ],
}

/** The part of the model to highlight for a structure (usually the same id). */
export const partOf = (structure) => structure?.part ?? structure?.id
