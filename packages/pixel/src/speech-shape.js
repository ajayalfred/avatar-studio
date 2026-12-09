export const SPEECH_GAP = 8;
export const SPEECH_FONT = 'system-ui, sans-serif';
export const SPEECH_RADIUS = 12;
export const SPEECH_PADDING = 8;
export const SPEECH_FONT_SIZE = 13;
export const SPEECH_LINE_HEIGHT = 18;

// Find the visible avatar/scene boundary. A fixed fractional canvas inset can
// leave the bubble floating, or overlap a broader portrait. Include every scene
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
