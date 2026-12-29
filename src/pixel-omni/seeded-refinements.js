// User-directed, seed-local portrait edits. The imported atlas stays frozen.
const junoFaces = {
  16: { size: 16, stripe: 10, mouth: ['E..E', '.EE.'] },
  12: { size: 14, stripe: 8, mouth: ['E..E', '.EE.'] },
  8: { size: 10, stripe: 6, mouth: ['EE'] },
};

function refineJuno(detail, original) {
  const { size, stripe, mouth } = junoFaces[detail];
  const cells = [...original];
  for (let x = 0; x < size; x++) {
    const index = stripe * size + x;
    if (cells[index] === 'L') cells[index] = 'B';
  }
  const left = (size - mouth[0].length) / 2;
  for (const [y, row] of mouth.entries()) {
    for (const [x, role] of [...row].entries()) {
      if (role === 'E') cells[(stripe + y) * size + left + x] = role;
    }
  }
  return cells;
}

export function refineSeededCells(identity, detail, original) {
  if (identity.seed === 'agent-4') return refineJuno(detail, original);
  if (identity.seed !== 'agent-2' || detail === 8) return original;
  const n = detail === 16 ? 16 : 14;
  const cells = [...original];
  // Sundae: one plain tapered cone, without drips or waffle speckles.
  // Keep the entire scoop, face and palette above this boundary untouched.
  const firstRow = detail === 16 ? 9 : 7;
  for (let y = firstRow; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const i = y * n + x;
      if (!['.', 'O'].includes(cells[i])) cells[i] = 'A';
    }
  }
  return cells;
}
