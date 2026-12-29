const HOLD_DURATION = 4000;

// Hold a settled frame, then resume the original sequence at its usual speed.
export function pixelLoopStep(elapsed, stepDuration, steps, holdAfter = steps) {
  const time = elapsed % (steps * stepDuration + HOLD_DURATION);
  const holdStart = holdAfter * stepDuration;
  if (time < holdStart) return Math.floor(time / stepDuration);
  if (time < holdStart + HOLD_DURATION) return holdAfter - 1;
  return Math.floor((time - HOLD_DURATION) / stepDuration);
}
