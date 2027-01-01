// Every fixed number in the app lives here, so the rules are easy to find and change.

// The five small efforts a beginner can pick from.
// "meters" is how far the squad's shared marker moves on the trail.
// It is a game, not a measurement of exercise.
export const EFFORTS = [
  { id: 'walk',    name: '10 min walk',         note: 'Around the block counts', meters: 900 },
  { id: 'squats',  name: '20 squats',           note: 'Anywhere, no kit',        meters: 250 },
  { id: 'stretch', name: '5 min stretch',       note: 'Before bed is fine',      meters: 150 },
  { id: 'cycle',   name: '15 min cycle',        note: 'The commute counts too',  meters: 2200 },
  { id: 'home',    name: '10 min home workout', note: 'Follow anything you like', meters: 700 },
]

// One shared route. The squad walks it together, so the trail is the progress bar.
export const TRAIL = {
  name: 'Riverside Loop',
  totalMeters: 12000,
  checkpoints: [
    { at: 0,     name: 'Trailhead' },
    { at: 3000,  name: 'Old bridge' },
    { at: 6000,  name: 'Tea stall' },
    { at: 9000,  name: 'Pine bend' },
    { at: 12000, name: 'Lookout point' },
  ],
}

export function effortById(id) {
  return EFFORTS.find(function (e) { return e.id === id })
}
