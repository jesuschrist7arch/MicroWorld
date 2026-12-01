// The lab's stations. Each one is a place in the room and a section of the app.
// `stage` is the build stage that makes it usable. Positions live in scene/lab/layout.js.
export const STATIONS = [
  {
    id: 'specimen',
    name: 'Specimen Station',
    navLabel: 'Specimen',
    action: 'View specimen',
    detail: 'Magnified 3D model of Escherichia coli',
    stage: 3,
    ready: true,
  },
  { id: 'microscope', name: 'Microscope', navLabel: 'Microscope', action: 'Use microscope', detail: 'Six slides · bright-field and dark-field', stage: 4, ready: true },
  { id: 'library', name: 'Microbe Library', navLabel: 'Library', action: 'Open library', detail: 'Profiles of all six organisms', stage: 5, ready: true },
  { id: 'incubator', name: 'Incubator', navLabel: 'Growth', action: 'Watch binary fission', detail: 'How E. coli divides', stage: 7, ready: true },
  { id: 'history', name: 'Discovery Wall', navLabel: 'History', action: 'Explore history', detail: 'How microorganisms were discovered', stage: 8, ready: false },
  { id: 'quiz', name: 'Identification Quiz', navLabel: 'Quiz', action: 'Start quiz', detail: 'Identify organisms by sight', stage: 9, ready: false },
]

export const STATIONS_BY_ID = Object.fromEntries(STATIONS.map((s) => [s.id, s]))
