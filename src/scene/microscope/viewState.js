// Stage position (where on the slide you're looking), in µm. Changes every
// time you drag, so it lives outside React like the joystick input does.
export const stage = { x: 0, y: 0 }

export function resetStage() {
  stage.x = 0
  stage.y = 0
}
