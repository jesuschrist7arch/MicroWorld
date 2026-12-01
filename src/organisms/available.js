// Which organisms have a 3D model. Kept separate from registry.js (which imports
// the models and Three.js) so the interface can check it without loading 3D code.
export const MODEL_IDS = ['ecoli', 'saureus', 't4', 'yeast', 'paramecium', 'chlamydomonas']

export const hasModel = (id) => MODEL_IDS.includes(id)
