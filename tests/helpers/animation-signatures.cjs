const { createHash } = require('node:crypto');
const { scene } = require('../../work/flat-avatar/check-auto-faces.cjs');
const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
exports.animationSignatures = () => {
  const result = {};
  for (const reduced of [false, true]) for (const [name, times] of [
    ['look', [700, 2100, 4200, 6300]], ['happy', [700, 2100, 5500]],
    ['curious', [700, 2100]], ['focused', [700, 2100]], ['thinking', [700, 2100]],
    ['reassure', [700, 2100]], ['jump', [700, 1000, 1700]],
    ['shuffle', [700, 1300, 2300, 2900]], ['hop-return', [700, 1500, 2600, 3500]],
    ['enter-up', [700, 1300, 2100, 2500]], ['vertical-spin', [700, 1300, 2300]],
    ['building', [700, 3300, 6500]], ['reading', [700, 2500, 4700]],
    ['coding', [700, 2500, 4700]], ['tools', [700, 2500, 4700]],
  ]) {
    const studio = scene(reduced);
    try {
      studio.activate(); studio.step(400); studio.click(name);
      for (const time of times) {
        studio.step(time);
        result[`${reduced ? 'reduced' : 'normal'}/${name}/${time}`] = hash(studio.avatars.map(avatar =>
          Object.fromEntries(Object.entries(avatar.parts).map(([part, node]) => {
            const {id, style, ...attrs} = node.attrs; return [part, attrs];
          }))));
      }
      studio.click('jump'); studio.step(times.at(-1) + 120);
      result[`${reduced ? 'reduced' : 'normal'}/${name}/interrupt`] = hash([studio.faces(), studio.bodies()]);
    } finally { studio.window.flatAvatar.destroy(); }
  }
  return result;
};
