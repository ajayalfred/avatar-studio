/** The plane's gentle float is shared by complete accent-colored foreground objects. */
export function sampleAccentBounce(scene,time,index=0){
  let seed=0;for(const character of scene)seed=(seed*31+character.charCodeAt(0))>>>0;
  const envelope=Math.min(1,Math.max(0,time)/900),phase=(seed%1000)/1000*Math.PI*2+index*1.7;
  const period=5000+(seed%900);
  return{y:Math.sin(time/period*Math.PI*2+phase)*2.7*envelope,angle:Math.sin(time/(period+800)*Math.PI*2+phase)*.6*envelope};
}
