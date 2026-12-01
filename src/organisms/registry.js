// Which organisms have a 3D model in the specimen view.
// Each stage that adds a model adds it here.
const MODELS = new Set(['ecoli'])

export const hasModel = (id) => MODELS.has(id)
