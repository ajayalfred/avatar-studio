// Standard tooltip carets, intentionally independent of avatar pixel pitch.
export const SPEECH_ARROW_PATHS = {
  top:'M0 6 6 0 12 6Z', bottom:'M0 0 6 6 12 0Z',
  left:'M6 0 0 6 6 12Z', right:'M0 0 6 6 0 12Z',
};
export const SPEECH_ARROW_SIZE = 6;
export const SPEECH_ARROW_INSET = 20;
export const SPEECH_FONT = 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
export const SPEECH_RADIUS = 12;
export const SPEECH_PADDING = 12;
export const SPEECH_FONT_SIZE = 14;
export const SPEECH_LINE_HEIGHT = 20;

// Find the visible avatar/scene boundary. A fixed fractional canvas inset can
// leave the arrow floating, or overlap a broader portrait. Include every scene
// phase so the bubble's anchor never moves while its foreground icon animates.
export function speechVisibleInsets(avatar,art,scene,actionPixelFrame) {
  const portrait = actionPixelFrame(avatar,art), placement = art.placement || {scale:1,x:0,y:0};
  const sx = placement.scale * (placement.widthScale || 1), sy = placement.scale;
  let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
  const include = (p,xScale,yScale,x,y) => {
    left=Math.min(left,p.x*xScale+x); right=Math.max(right,(p.x+1)*xScale+x);
    top=Math.min(top,p.y*yScale+y); bottom=Math.max(bottom,(p.y+1)*yScale+y);
  };
  for (const p of portrait.pixels) include(p,sx,sy,placement.x,placement.y);
  if (scene !== 'default') for (let phase=0;phase<8;phase++)
    for (const p of actionPixelFrame(avatar,art,scene,phase).pixels) include(p,1,1,0,0);
  return {top:top/art.tile,left:left/art.tile,bottom:1-bottom/art.tile,right:1-right/art.tile};
}
