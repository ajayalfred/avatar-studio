export function pixelSceneLabel(scene) {
  return scene.id === 'christmas' ? `🎅 ${scene.label}` : scene.label;
}
