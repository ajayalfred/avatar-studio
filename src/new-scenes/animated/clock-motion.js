/** Shared slow clock cadence: a small discrete minute-hand step every 1.2 seconds. */
export const CLOCK_TICK_MS=1200;
export const CLOCK_TICK_DEGREES=6;
export function sampleClockHands(time){
  const ticks=Math.floor(Math.max(0,time)/CLOCK_TICK_MS);
  return{minute:ticks*CLOCK_TICK_DEGREES,hour:ticks*CLOCK_TICK_DEGREES/12};
}
