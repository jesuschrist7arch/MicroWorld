// Lab Journal goals. Each checks the saved progress.
export const OBJECTIVES = [
  { id: 'model', text: 'Open a specimen’s 3D model', done: (p) => p.flags?.model },
  { id: 'structure', text: 'Inspect a cell structure', done: (p) => p.flags?.structure },
  { id: 'sharp1000', text: 'Bring a slide into sharp focus at 1000×', done: (p) => p.flags?.sharp1000 },
  { id: 'darkfield', text: 'Try dark-field illumination', done: (p) => p.flags?.darkfield },
  { id: 'fission', text: 'Watch a complete binary fission', done: (p) => p.flags?.fission },
  { id: 'history', text: 'Read three discoveries on the Discovery Wall', done: (p) => Object.keys(p.history ?? {}).length >= 3 },
  { id: 'quiz', text: 'Score 5 or more in the identification quiz', done: (p) => (p.quizBest ?? 0) >= 5 },
  { id: 'all', text: 'Observe all six organisms', done: (p) => Object.keys(p.observed ?? {}).length >= 6 },
]
