// Shared physical projection for the three static factory forms.
export const FACTORY_FORMS = {
  house: { x: 120, y: 282, width: 104, depth: 82, height: 104, doorHeight: 76 },
  works: { x: 108, y: 282, width: 120, depth: 64, height: 104, doorHeight: 76 },
  hall: { x: 110, y: 285, width: 117, depth: 73, height: 104, doorHeight: 76 },
};
export function factoryPoint(form, u, v, z = 0) {
  return [form.x + u + .65 * v, form.y + .22 * u - .38 * v - z];
}
export function factoryRoofHeight(form) {
  return form.height;
}
