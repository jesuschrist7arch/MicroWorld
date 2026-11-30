// The five sections of MicroWorld. `stage` is the build stage that delivers it.
export const SECTIONS = [
  { id: 'explore', label: 'Explore', stage: 1, ready: true },
  { id: 'library', label: 'Library', fullLabel: 'Microbe Library', stage: 3, ready: false },
  { id: 'structures', label: 'Structures', fullLabel: 'Cell Structures', stage: 4, ready: false },
  { id: 'growth', label: 'Growth', fullLabel: 'Growth and Reproduction', stage: 5, ready: false },
  { id: 'quiz', label: 'Quiz', fullLabel: 'Identification Quiz', stage: 6, ready: false },
]
