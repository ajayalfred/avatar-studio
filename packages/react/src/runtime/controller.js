import { createFlatExpressions } from './expressions.js';

// Glyph targets are immutable geometry, not playback state. Reuse their costly
// contour alignment across the cast while keeping every controller independent.
const expressionGeometry = new Map();
let idleSerial = 0;
function sharedExpressions(input) {
  const key = JSON.stringify(input);
  if (!expressionGeometry.has(key)) {
    const freeze = value => {
      if (value && typeof value === 'object' && !Object.isFrozen(value)) {
        Object.values(value).forEach(freeze);
        Object.freeze(value);
      }
      return value;
    };
    if (expressionGeometry.size >= 8) expressionGeometry.delete(expressionGeometry.keys().next().value);
    expressionGeometry.set(key, freeze(createFlatExpressions(input)));
  }
  return expressionGeometry.get(key);
}

// React owns controls; this controller owns only live SVG attributes.
export function createFlatAvatarController(demo,{bindControls=false,onExpressionChange=()=>{},onActivityChange=()=>{},onMotionComplete=()=>{},environment,nextInitialFace,nextRandomChoice}={}) {
  if (!demo) return;
  const window=environment?.window || globalThis.window;
  const document=environment?.document || globalThis.document;
  const performance=environment?.performance || globalThis.performance;
  const requestAnimationFrame=environment?.requestAnimationFrame || globalThis.requestAnimationFrame;
  const cancelAnimationFrame=environment?.cancelAnimationFrame || globalThis.cancelAnimationFrame;
  const setTimeout=environment?.setTimeout || globalThis.setTimeout;
  const clearTimeout=environment?.clearTimeout || globalThis.clearTimeout;
  const avatars=Array.from(demo.querySelectorAll('[data-flat-avatar]'),svg=>({
    shape:svg.dataset.flatAvatar,
    points:JSON.parse(svg.dataset.points),
    holes:JSON.parse(svg.dataset.holes || '[]'),
    body:svg.querySelector('[data-part="body"]'),
    character:svg.querySelector('[data-part="character"]'),
    elevation:svg.querySelector('[data-part="elevation"]'),
    shadow:svg.querySelector('[data-part="ground-shadow"]'),
    santaHat:svg.querySelector('[data-part="santa-hat"]'),
    face:svg.querySelector('[data-part="face"]'),
    vortexClip:svg.querySelector('[data-part="vortex-clip-shape"]'),
    wind:svg.querySelector('[data-part="vortex-wind"]'),
    bands:[0,1,2].map(i=>svg.querySelector(`[data-part="vortex-band-${i}"]`)),
    eyeClip:svg.querySelector('[data-part="eye-clip-shape"]'),
    eyes:[svg.querySelector('[data-part="eye-left"]'),svg.querySelector('[data-part="eye-right"]')],
    mouth:svg.querySelector('[data-part="smile"]'),
    page:svg.querySelector('[data-part="reading-page"]'),
    building:svg.querySelector('[data-part="building-prop"]'),
    blueprintLines:Array.from({length:11},(_,i)=>svg.querySelector(`[data-part="blueprint-line-${i}"]`)),
    editor:svg.querySelector('[data-part="coding-prop"]'),
    codeLines:[0,1,2].map(i=>svg.querySelector(`[data-part="code-line-${i}"]`)),
    cursor:svg.querySelector('[data-part="code-cursor"]'),
    tools:svg.querySelector('[data-part="tools-prop"]'),
    gear:svg.querySelector('[data-part="tool-gear"]'),
    extras:Object.fromEntries(['brow-left','brow-right','tear-left','tear-right','sweat','tongue','tongue-mark','teeth','halo']
      .map(part=>[part,svg.querySelector(`[data-part="${part}"]`)]))
  }));
  if (!avatars.length) return;
  avatars.forEach(avatar=>{
    avatar.groundY=Math.max(...avatar.points.map(p=>p[1]));
    avatar.topY=Math.min(...avatar.points.map(p=>p[1]));
  });
  avatars.forEach(avatar=>Object.assign(avatar,{action:null,movementPose:null,spinEyes:0,faceVisibility:1,
    idleElapsed:0,idlePhase:(++idleSerial*.61803398875%1)*Math.PI*2,idlePeriod:3000,
    blinkStart:null,nextBlink:Infinity,blinkScale:1}));
  avatars.forEach(avatar=>{avatar.face.setAttribute('opacity','1');avatar.face.setAttribute('display','inline');});
  const mouth=avatars[0].mouth;
  const mouthSmile = mouth.getAttribute('d');
  const mouthRestTransform = mouth.getAttribute('transform') || '';
  const mouthTranslation=mouthRestTransform.match(/translate\(\s*([-.\d]+)[ ,]+([-.\d]+)\s*\)/);
  const mouthOffsetX=Number(mouthTranslation?.[1] || 0);
  const mouthOffsetY=Number(mouthTranslation?.[2] || 0);
  const mouthSmileValues=mouthSmile.match(/-?\d*\.?\d+/g).map(Number);
  // Matching curve segments keep the smile-to-O transition continuous.
  const mouthOScale=1.4;
  const mouthO = 'M-4.982 42.222 C-0.739333 37.926 3.503333 37.926 7.746 42.222 C9.434 44.285 10.382 47.084 10.382 50 C10.382 56.075 6.353 61 1.382 61 C-3.589 61 -7.618 56.075 -7.618 50 C-7.618 47.084 -6.674 44.285 -4.982 42.222Z'.match(/-?\d*\.?\d+/g).map((value,i)=>{
    const center=i%2 ? 50 : 1.382;
    return center+(Number(value)-center)*mouthOScale;
  });
  const orbitRadius=175, orbitCenterX=1.382;
  const expressions=sharedExpressions({mouthSmile,mouthOffsetX,mouthOffsetY,mouthO});
  let selectedExpression='default', currentFace=expressions.presets.default, faceTransition=null;
  let expressionDeadline=null, expressionTimer=null;
  let automaticFaces=true;
  const activityNames=['building','reading','coding','tools'];
  const activityDurations={building:7200,reading:6600,coding:6200,tools:5700};
  let activity=null,outgoingActivity=null;
  const facialChoices=['look',...Object.keys(expressions.presets).filter(name=>name!=='default')];
  const bodyLookDegrees=8, eyeLookDegrees=25, mouthLookDegrees=22, faceLookDegrees=30;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const removers=[];
  let destroyed=false;
  function listen(target,type,handler) {
    target.addEventListener(type,handler);
    removers.push(()=>target.removeEventListener?.(type,handler));
  }
  if(bindControls) {
    const costumeButtons=Array.from(demo.querySelectorAll('[data-flat-costume]'));
    costumeButtons.forEach(button=>listen(button,'click',()=>{
      const name=button.dataset.flatCostume;
      if(demo.dataset.costume===name)delete demo.dataset.costume;
      else demo.dataset.costume=name;
      costumeButtons.forEach(control=>control.setAttribute('aria-pressed',String(control.dataset.flatCostume===demo.dataset.costume)));
    }));
  }
  let active=false, frame=0, lookStart=null;
  let lastTime=null;
  let lookYaw=0, lookPitch=0, lookFromYaw=0, lookFromPitch=0;
  let mouthRoundness=0, lookFromMouth=0;
  let lookFaceWeight=0, lookFromFaceWeight=0;
  let emotionStart=null, emotionYaw=0, emotionPitch=0, emotionFromYaw=0, emotionFromPitch=0;
  let lookFromEmotionYaw=0, lookFromEmotionPitch=0;
  let emotionResolution=0, lookFromEmotionResolution=0;
  const ease = t => t<.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2;
  function path(p) {
    const count=p.length;
    let d=`M${p[0][0].toFixed(2)},${p[0][1].toFixed(2)}`;
    for (let i=0;i<count;i++) {
      const a=p[(i+count-1)%count], b=p[i], c=p[(i+1)%count], e=p[(i+2)%count];
      d+=`C${(b[0]+(c[0]-a[0])/6).toFixed(2)},${(b[1]+(c[1]-a[1])/6).toFixed(2)} ${(c[0]-(e[0]-b[0])/6).toFixed(2)},${(c[1]-(e[1]-b[1])/6).toFixed(2)} ${c[0].toFixed(2)},${c[1].toFixed(2)}`;
    }
    return d+'Z';
  }
  function vortexWidth(u) {
    return 12+133*(1-u)**1.1+8*Math.sin(6*Math.PI*u)*Math.sin(Math.PI*u);
  }
  function vortexFlow(y,phase) {
    const u=Math.max(0,Math.min(1,(y+102)/238));
    return 11*Math.sin(5*Math.PI*u-phase)*Math.sin(Math.PI*u)**2;
  }
  function vortexTemplate() {
    if (vortexTemplate.cached) return vortexTemplate.cached;
    const p=[];
    for(let i=0;i<32;i++) {
      const angle=Math.PI*(1-i/32);
      p.push([145*Math.cos(angle),-102-34*Math.sin(angle)]);
    }
    for(let i=0;i<56;i++) {const u=i/56;p.push([vortexWidth(u),-102+238*u]);}
    for(let i=0;i<16;i++) {const angle=Math.PI*i/16;p.push([12*Math.cos(angle),136+11*Math.sin(angle)]);}
    for(let i=0;i<56;i++) {const u=1-i/56;p.push([-vortexWidth(u),-102+238*u]);}
    return vortexTemplate.cached=p;
  }
  function prepareVortex(avatar) {
    const outline=vortexTemplate();
    avatar.vortexPoints=avatar.points.map(([x,y])=>{
      const angle=Math.atan2(y,x),rx=Math.cos(angle),ry=Math.sin(angle);
      let radius=0;
      for(let i=0;i<outline.length;i++) {
        const a=outline[i],b=outline[(i+1)%outline.length];
        const ex=b[0]-a[0],ey=b[1]-a[1],denominator=rx*ey-ry*ex;
        if(Math.abs(denominator)<1e-9) continue;
        const distance=(a[0]*ey-a[1]*ex)/denominator;
        const edge=(a[0]*ry-a[1]*rx)/denominator;
        if(distance>radius && edge>=0 && edge<=1)radius=distance;
      }
      return [radius*rx,radius*ry];
    });
    avatar.vortexOffset=avatar.groundY-Math.max(...avatar.vortexPoints.map(p=>p[1]));
  }
  function matchEntryContour(points,outline) {
    // Follow perimeter distance so the thin, concave neck stays intact for
    // every avatar, including the stamp and the asymmetric silhouettes.
    const area=p=>p.reduce((sum,a,i)=>{const b=p[(i+1)%p.length];return sum+a[0]*b[1]-b[0]*a[1];},0);
    if(area(points)*area(outline)<0)outline=[outline[0],...outline.slice(1).reverse()];
    let top=0;
    points.forEach((p,i)=>{if(p[1]<points[top][1]-.01 || (Math.abs(p[1]-points[top][1])<=.01 && Math.abs(p[0])<Math.abs(points[top][0])))top=i;});
    const distances=p=>{
      const d=[0];
      p.forEach((a,i)=>{const b=p[(i+1)%p.length];d.push(d[i]+Math.hypot(b[0]-a[0],b[1]-a[1]));});
      return d;
    };
    const ordered=points.map((_,i)=>points[(top+i)%points.length]);
    const from=distances(ordered),to=distances(outline),mapped=[];
    let edge=0;
    ordered.forEach((_,i)=>{
      const distance=from[i]/from.at(-1)*to.at(-1);
      while(edge<outline.length-1 && to[edge+1]<distance)edge++;
      const a=outline[edge],b=outline[(edge+1)%outline.length],t=(distance-to[edge])/(to[edge+1]-to[edge]);
      mapped[(top+i)%points.length]=a.map((value,j)=>value+(b[j]-value)*t);
    });
    return mapped;
  }
  function prepareEntry(avatar) {
    const puddle=Array.from({length:192},(_,i)=>{
      const angle=-Math.PI/2+i*Math.PI*2/192,s=Math.sin(angle);
      return [104*Math.cos(angle),(s<0 ? 24 : 10)*s];
    });
    const segments=[
      [[27,-140],[44,-117],[44,-90]],[[44,-58],[20,-51],[15,-20]],
      [[9,25],[9,75],[25,112]],[[35,136],[78,142],[104,147]],
      [[121,152],[124,164],[111,174]],[[91,189],[43,185],[0,185]],
      [[-43,185],[-91,189],[-111,174]],[[-124,164],[-121,152],[-104,147]],
      [[-78,142],[-35,136],[-25,112]],[[-9,75],[-9,25],[-15,-20]],
      [[-20,-51],[-44,-58],[-44,-90]],[[-44,-117],[-27,-140],[0,-140]]
    ];
    const liquid=[];let start=[0,-140];
    segments.forEach(([a,b,end])=>{
      for(let i=0;i<20;i++){
        const t=i/20,s=1-t;
        liquid.push(start.map((v,j)=>s*s*s*v+3*s*s*t*a[j]+3*s*t*t*b[j]+t*t*t*end[j]));
      }
      start=end;
    });
    avatar.dropPoints=matchEntryContour(avatar.points,puddle);
    avatar.risePoints=matchEntryContour(avatar.points,liquid);
    avatar.dropOffset=185-Math.max(...avatar.dropPoints.map(p=>p[1]));
    avatar.riseOffset=185-Math.max(...avatar.risePoints.map(p=>p[1]));
  }
  function riseFlow(y,phase) {
    const u=Math.max(0,Math.min(1,(185-y)/325));
    return 18*Math.sin(4*Math.PI*u-phase)*Math.sin(Math.PI*u)**1.3;
  }
  function entryState(t) {
    const clamp=t=>Math.max(0,Math.min(1,t));
    return {lift:ease(clamp((t-.04)/.26)),front:-.16+1.36*clamp((t-.06)/.68),
      drain:ease(clamp((t-.06)/.66))};
  }
  function entryReveal(avatar,y,state) {
    const level=(y-avatar.topY)/(avatar.groundY-avatar.topY);
    return ease(Math.max(0,Math.min(1,(state.front-level)/.18)));
  }
  function entryPoint(avatar,index,state,phase) {
    const [x,y]=avatar.points[index],[dx,dy]=avatar.dropPoints[index],[rx,ry]=avatar.risePoints[index];
    const pool=ease(Math.max(0,Math.min(1,(ry-78)/75)));
    const liquidX=(rx+riseFlow(ry,phase)*(1-.65*pool))*(1-.98*state.drain*pool);
    const liquidY=ry+avatar.riseOffset-(185-avatar.groundY)*state.drain*pool;
    const fromY=dy+avatar.dropOffset;
    const flowingX=dx+(liquidX-dx)*state.lift,flowingY=fromY+(liquidY-fromY)*state.lift;
    const formed=entryReveal(avatar,y,state);
    return [flowingX+(x-flowingX)*formed,flowingY+(y-flowingY)*formed];
  }
  function riseBand(outline,y) {
    const intersections=[];
    outline.forEach((a,i)=>{
      const b=outline[(i+1)%outline.length];
      if((a[1]<=y && b[1]>y) || (b[1]<=y && a[1]>y))intersections.push(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]));
    });
    if(intersections.length<2)return null;
    const left=Math.min(...intersections),right=Math.max(...intersections);
    return {center:(left+right)/2,width:(right-left)*.40};
  }
  function setBody(avatar,pose) {
    const {points,holes,body,eyeClip,vortexClip,wind,bands}=avatar;
    const morph=avatar.movementPose?.vortex || 0;
    const entry=avatar.movementPose?.entry || 0;
    const entryProgress=avatar.movementPose?.entryProgress || 0;
    const forming=entryState(entryProgress);
    const phase=avatar.movementPose?.vortexPhase || 0;
    const risePhase=avatar.movementPose?.risePhase || 0;
    if(morph>0 && !avatar.vortexPoints)prepareVortex(avatar);
    if(entry>0 && !avatar.dropPoints)prepareEntry(avatar);
    const outline=morph>0 || entry>0 ? points.map(([x,y],i)=>{
      const [vx,vy]=morph>0 ? avatar.vortexPoints[i] : [x,y];
      const [ex,ey]=entry>0 ? entryPoint(avatar,i,forming,risePhase) : [x,y];
      return [x+(vx+vortexFlow(vy,phase)-x)*morph+(ex-x)*entry,
        y+(vy+(avatar.vortexOffset || 0)-y)*morph+(ey-y)*entry];
    }) : points;
    const openings=morph>0 || entry>0 ? holes.map(hole=>{
      const center=hole.reduce((sum,p)=>sum.map((value,j)=>value+p[j]/hole.length),[0,0]);
      const holeForm=entry>0 ? entryReveal(avatar,Math.max(...hole.map(p=>p[1])),forming) : 1;
      const scale=Math.max(0,1-morph-entry*(1-holeForm));
      return hole.map(p=>p.map((value,j)=>center[j]+(value-center[j])*scale));
    }) : holes;
    const projectContour=contour=>contour.map(([x,y])=>{
      const p=projectPoint(x,y,bodyLookDegrees/faceLookDegrees*(1-entry),lookYaw,lookPitch+(pose.taskPitch || 0));
      return [p.x,p.y];
    });
    const projected=projectContour(outline);
    renderSantaHat(avatar,projected);
    const d=[projected,...openings.map(projectContour)].map(path).join('');
    body.setAttribute('d',d);
    eyeClip.setAttribute('d',d);
    vortexClip.setAttribute('d',d);
    // Keep the liquid entrance's changing pool baseline on the same surface.
    const poolFloor=entry ? Math.max(0,Math.max(...outline.map(p=>p[1]))-avatar.groundY) : 0;
    renderGroundShadow(avatar,projected,poolFloor);
    const flowWeight=entry*Math.sin(Math.PI*Math.max(0,Math.min(1,(entryProgress-.04)/.70)))**2;
    wind.setAttribute('opacity',String(.42*morph*morph+.38*flowWeight));
    bands.forEach((band,i)=>{
      if(flowWeight>morph){
        const u=.16+.68*(((i/3+risePhase/(Math.PI*2)*.45)%1+1)%1);
        const top=Math.min(...outline.map(p=>p[1])),bottom=Math.max(...outline.map(p=>p[1]));
        const frontY=avatar.topY+(avatar.groundY-avatar.topY)*forming.front;
        const fluidTop=Math.max(top+3,Math.min(bottom-8,frontY));
        const baseline=bottom-(bottom-fluidTop)*u,profile=riseBand(outline,baseline);
        if(!profile){band.setAttribute('d','');return;}
        const {center,width}=profile;
        band.setAttribute('d',`M${center-width},${baseline+3} C${center-width*.4},${baseline+9} ${center+width*.4},${baseline+5} ${center+width},${baseline-4}`);
        return;
      }
      if(!morph) {band.setAttribute('d','');return;}
      const u=[.16,.40,.66][i],y=-102+238*u;
      const center=vortexFlow(y,phase),width=vortexWidth(u)*.78,baseline=y+avatar.vortexOffset;
      band.setAttribute('d',`M${center-width},${baseline+3} C${center-width*.4},${baseline+22} ${center+width*.5},${baseline+18} ${center+width},${baseline-7}`);
    });
  }
  function renderSantaHat(avatar,outline) {
    if(!avatar.santaHat)return;
    const top=Math.min(...outline.map(p=>p[1])),bottom=Math.max(...outline.map(p=>p[1]));
    const bodyWidth=Math.max(...outline.map(p=>p[0]))-Math.min(...outline.map(p=>p[0]));
    const crown=outline.filter(p=>p[1]<=top+(bottom-top)*.14);
    const left=Math.min(...crown.map(p=>p[0])),right=Math.max(...crown.map(p=>p[0]));
    const width=Math.max(bodyWidth*.38,Math.min(bodyWidth*.78,right-left+16));
    const crownDepth=avatar.shape==='starfish' ? Math.min(80,(bottom-top)*.28) : Math.min(24,(bottom-top)*.10);
    const x=(left+right)/2,y=top+crownDepth,scale=width/180;
    avatar.santaHat.setAttribute('transform',`translate(${x.toFixed(3)} ${y.toFixed(3)}) scale(${scale.toFixed(3)})`);
    avatar.santaHat.setAttribute('opacity',String(avatar.movementPose?.arrivalFace ?? 1));
  }
  function renderGroundShadow(avatar,outline,poolFloor) {
    if(!avatar.shadow)return;
    const {x=200,y=205,xScale=1,yScale=1,angle=0}=avatar.bodyTransform || {};
    const sine=Math.sin(angle),cosine=Math.cos(angle);
    let left=Infinity,right=-Infinity,bottom=-Infinity;
    for(const [px,py] of outline) {
      const sx=x+px*xScale*cosine-py*yScale*sine;
      left=Math.min(left,sx);right=Math.max(right,sx);
      bottom=Math.max(bottom,y+px*xScale*sine+py*yScale*cosine);
    }
    const floor=360,clearance=64;
    const elevation=floor-clearance-205-avatar.groundY-poolFloor;
    avatar.elevation?.setAttribute('transform',`translate(0 ${elevation})`);
    const distance=Math.max(0,floor-bottom-elevation);
    const width=right-left;
    // A broad overhead light: more separation spreads and softens the penumbra.
    const values={cx:(left+right)/2,cy:floor,
      rx:Math.max(12,width*.64)+distance*.56,
      ry:Math.max(10,width*.10)+distance*.22,
      opacity:1/Math.pow(1+distance/75,1.35)};
    for(const [key,value] of Object.entries(values))avatar.shadow.setAttribute(key,value.toFixed(3));
  }
  // The face leads the turn; the body follows with a smaller angle on the same sphere.
  function projectPoint(x,y,turnScale=1,yaw=lookYaw,pitch=lookPitch) {
    const localX=x-orbitCenterX;
    const z=Math.sqrt(Math.max(0,orbitRadius*orbitRadius-localX*localX-y*y));
    const cy=Math.cos(yaw*turnScale), sy=Math.sin(yaw*turnScale);
    const cp=Math.cos(pitch*turnScale), sp=Math.sin(pitch*turnScale);
    const turnedX=localX*cy+z*sy, turnedZ=z*cy-localX*sy;
    return {x:orbitCenterX+turnedX,y:y*cp-turnedZ*sp,z:turnedZ*cp+y*sp};
  }
  function clipToFront(vertices) {
    const visible=[];
    for (let i=0;i<vertices.length;i++) {
      const a=vertices[(i+vertices.length-1)%vertices.length], b=vertices[i];
      const aFront=a.z>=0, bFront=b.z>=0;
      if (aFront!==bFront) {
        const t=a.z/(a.z-b.z);
        visible.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:0});
      }
      if (bFront) visible.push(b);
    }
    return visible;
  }
  function renderEyes({eyes,blinkScale}) {
    [-28.618,31.382].forEach((eyeX,index)=>{
      const perimeter=[];
      for (const cap of [1,-1]) {
        for (let i=0;i<=36;i++) {
          const a=i*Math.PI/36+(cap===1 ? 0 : Math.PI);
          const x=eyeX+14*Math.cos(a);
          const y=6.469+(cap*11+14*Math.sin(a))*blinkScale;
          perimeter.push(projectPoint(x,y,eyeLookDegrees/faceLookDegrees));
        }
      }
      const visible=clipToFront(perimeter);
      const d=visible.length<3 ? '' : visible.map((p,i)=>`${i?'L':'M'}${p.x.toFixed(3)},${p.y.toFixed(3)}`).join('')+'Z';
      eyes[index].setAttribute('d',d);
      eyes[index].setAttribute('fill','#19151d');
      eyes[index].setAttribute('opacity','1');
      eyes[index].setAttribute('transform','');
    });
  }
  function renderMouth({mouth}) {
    mouth.setAttribute('stroke-width','5');
    mouth.setAttribute('opacity','1');
    if (mouthRoundness===0 && lookYaw===0 && lookPitch===0) {
      mouth.setAttribute('d',mouthSmile);
      mouth.setAttribute('transform',mouthRestTransform);
      return;
    }
    const values=mouthSmileValues.map((from,i)=>from+(mouthO[i]-from)*mouthRoundness);
    if (lookYaw===0 && lookPitch===0) {
      let index=0;
      mouth.setAttribute('d',mouthSmile.replace(/-?\d*\.?\d+/g,()=>values[index++].toFixed(3)));
      mouth.setAttribute('transform',mouthRestTransform);
      return;
    }
    // Sample the five cubic segments before projection.
    const perimeter=[];
    let start=values.slice(0,2), offset=2;
    for (const degree of [3,3,3,3,3]) {
      const controls=[start];
      for (let i=0;i<degree;i++) controls.push(values.slice(offset+i*2,offset+i*2+2));
      for (let i=0;i<20;i++) {
        const t=i/20;
        let curve=controls.map(p=>p.slice());
        while (curve.length>1) curve=curve.slice(0,-1).map((p,j)=>[
          p[0]+(curve[j+1][0]-p[0])*t,p[1]+(curve[j+1][1]-p[1])*t
        ]);
        perimeter.push(projectPoint(curve[0][0]+mouthOffsetX,curve[0][1]+mouthOffsetY,mouthLookDegrees/faceLookDegrees));
      }
      start=controls[degree]; offset+=degree*2;
    }
    const visible=clipToFront(perimeter);
    mouth.setAttribute('d',visible.length<3 ? '' : visible.map((p,i)=>`${i?'L':'M'}${p.x.toFixed(3)},${p.y.toFixed(3)}`).join('')+'Z');
    mouth.setAttribute('transform','');
  }
  function drawGlyph(node,glyph,turnScale,{eye=false,blinkScale=1,offsetY=0,lookMouth=false,orbitYawScale=1,orbitPitchScale=1}={}) {
    if (glyph.opacity<=0) {
      node.setAttribute('d','');node.setAttribute('opacity','0');
      node.setAttribute('fill',glyph.color);node.setAttribute('transform','');
      return;
    }
    // Orbit each feature's center, preserving its full-size contour during emotion motion.
    const line=glyph.contours[0];
    const centerX=line.reduce((sum,p)=>sum+p[0],0)/line.length;
    const centerY=line.reduce((sum,p)=>sum+p[1],0)/line.length;
    const orbit=projectPoint(centerX,centerY,turnScale,emotionYaw*orbitYawScale,emotionPitch*orbitPitchScale);
    const orbitX=orbit.x-centerX, orbitY=orbit.y-centerY;
    const blink=eye ? 1-(1-blinkScale)*glyph.blinkable : 1;
    const contours=glyph.contours.map((line,index)=>{
      const vertices=line.map(([x,y],i)=>{
        if (lookMouth) {
          const target=index===0 ? expressions.lookMouth[i] : [1.382,60];
          x+=(target[0]-x)*mouthRoundness;
          y+=(target[1]-y)*mouthRoundness;
        }
        if (eye) y=6.469+(y-6.469)*blink;
        return projectPoint(x+orbitX,y+offsetY+orbitY,turnScale);
      });
      const visible=clipToFront(vertices);
      return visible.length<3 ? '' : visible.map((p,i)=>`${i?'L':'M'}${p.x.toFixed(3)},${p.y.toFixed(3)}`).join('')+'Z';
    });
    node.setAttribute('d',contours.join(''));
    node.setAttribute('fill',glyph.color);
    node.setAttribute('opacity',String(glyph.opacity));
    node.setAttribute('transform','');
  }
  function presentedFace() {
    const resolution=expressions.resolutions[selectedExpression];
    const face=resolution && emotionResolution>0 ? expressions.blend(currentFace,resolution.face,emotionResolution) : currentFace;
    return lookFaceWeight>0 ? expressions.blend(face,expressions.presets.default,lookFaceWeight) : face;
  }
  function renderExpression(avatar,face,pose) {
    face.eyes.forEach((eye,i)=>drawGlyph(avatar.eyes[i],eye,eyeLookDegrees/faceLookDegrees,{eye:true,blinkScale:avatar.blinkScale}));
    const mouthMotion={orbitYawScale:pose.mouthYawScale,orbitPitchScale:pose.mouthPitchScale};
    drawGlyph(avatar.mouth,face.mouth,mouthLookDegrees/faceLookDegrees,{lookMouth:true,...mouthMotion});
    avatar.mouth.setAttribute('stroke-width',String(face.mouthStroke*(1-mouthRoundness)));
  }
  function advanceExpression(now) {
    if (!faceTransition) return;
    const t=Math.max(0,Math.min(1,(now-faceTransition.start)/260));
    currentFace=expressions.blend(faceTransition.from,expressions.presets[selectedExpression],ease(t));
    if (t===1) { currentFace=expressions.presets[selectedExpression]; faceTransition=null; }
  }
  function updateEmotion(now) {
    emotionYaw=0;emotionPitch=0;emotionResolution=0;
    if (reduceMotion.matches || emotionStart===null) return;
    const settling=Math.max(0,Math.min(1,(now-emotionStart)/260));
    if (settling<1) {
      const remaining=1-ease(settling);
      emotionYaw=emotionFromYaw*remaining;emotionPitch=emotionFromPitch*remaining;
      return;
    }
    const motion=expressions.motions[selectedExpression];
    if (!motion) return;
    const pose=sampleEmotion(selectedExpression,Math.min(1,(now-emotionStart-260)/motion.duration));
    emotionYaw=pose.yaw;emotionPitch=pose.pitch;emotionResolution=pose.resolution;
  }
  function sampleEmotion(name,t) {
    const motion=expressions.motions[name],pose={yaw:0,pitch:0,resolution:0};
    if(!motion)return pose;
    const resolution=expressions.resolutions[name];
    if (resolution?.stops) {
      for(let i=1;i<resolution.stops.length;i++){
        const a=resolution.stops[i-1],b=resolution.stops[i];
        if(t<=b[0]){
          pose.resolution=a[1]+(b[1]-a[1])*ease((t-a[0])/(b[0]-a[0]));
          break;
        }
      }
    } else if (resolution) pose.resolution=ease(Math.max(0,Math.min(1,(t-resolution.start)/(resolution.end-resolution.start))));
    for (let i=1;i<motion.stops.length;i++) {
      const a=motion.stops[i-1],b=motion.stops[i];
      if (t<=b[0]) {
        const k=ease((t-a[0])/(b[0]-a[0]));
        pose.yaw=(a[1]+(b[1]-a[1])*k)*Math.PI/180;
        pose.pitch=(a[2]+(b[2]-a[2])*k)*Math.PI/180;
        break;
      }
    }
    return pose;
  }
  function sharedFaceFrame() {
    return {face:presentedFace(),name:selectedExpression,neutral:selectedExpression==='default' && !faceTransition,
      observing:lookStart!==null,lookYaw,lookPitch,mouthRoundness,emotionYaw,emotionPitch,
      mouthYawScale:selectedExpression==='thinking' ? -.4 : 1,mouthPitchScale:selectedExpression==='thinking' ? .3 : 1,
      browYawScale:selectedExpression==='thinking' ? .55 : 1};
  }
  function blendFaceFrames(from,to,weight) {
    const pose={...to,face:expressions.blend(from.face,to.face,weight),
      neutral:weight===0 ? from.neutral : weight===1 && to.neutral,
      observing:weight===0 ? from.observing : to.observing};
    for(const key of ['lookYaw','lookPitch','mouthRoundness','emotionYaw','emotionPitch','mouthYawScale','mouthPitchScale','browYawScale'])
      pose[key]=from[key]+(to[key]-from[key])*weight;
    pose.taskPitch=(from.taskPitch || 0)+((to.taskPitch || 0)-(from.taskPitch || 0))*weight;
    return pose;
  }
  function randomFaceFrame(avatar,now,shared) {
    const playback=avatar.facial;
    if(!playback)return shared;
    if(playback.mode==='handoff'){
      const weight=reduceMotion.matches ? 1 : ease(Math.min(1,(now-playback.start)/260));
      if(weight===1){avatar.facial=null;return shared;}
      return blendFaceFrames(playback.from,shared,weight);
    }
    const age=reduceMotion.matches && automaticFaces ? 0 : Math.max(0,now-playback.start),isLook=playback.name==='look';
    const duration=reduceMotion.matches ? 5000 : isLook ? 5600 : 5260;
    if(age>=duration){
      if(automaticFaces && active && !document.hidden && !reduceMotion.matches){
        if(age<duration+playback.pause)return shared;
        beginAutomaticFace(avatar,nextFacialChoice(avatar),now,shared);
        return randomFaceFrame(avatar,now,shared);
      }
      avatar.facial=null;return shared;
    }
    const neutral={face:expressions.presets.default,name:'default',neutral:true,observing:false,
      lookYaw:0,lookPitch:0,mouthRoundness:0,emotionYaw:0,emotionPitch:0,mouthYawScale:1,mouthPitchScale:1,browYawScale:1};
    let pose;
    if(isLook){
      const look=reduceMotion.matches ? {yaw:0,pitch:0,mouth:0} : sampleLook(Math.min(1,age/5600));
      pose={...neutral,observing:true,lookYaw:look.yaw,lookPitch:look.pitch,mouthRoundness:look.mouth};
    } else {
      const elapsed=Math.min(5000,age),motion=expressions.motions[playback.name];
      const progress=reduceMotion.matches ? 0 : Math.max(0,Math.min(1,(elapsed-260)/motion.duration));
      const sample=reduceMotion.matches ? {yaw:0,pitch:0,resolution:0} : sampleEmotion(playback.name,progress);
      const preset=expressions.presets[playback.name],resolution=expressions.resolutions[playback.name];
      pose={...neutral,neutral:false,name:playback.name,
        face:resolution && sample.resolution>0 ? expressions.blend(preset,resolution.face,sample.resolution) : preset,
        emotionYaw:sample.yaw,emotionPitch:sample.pitch,
        mouthYawScale:playback.name==='thinking' ? -.4 : 1,mouthPitchScale:playback.name==='thinking' ? .3 : 1,
        browYawScale:playback.name==='thinking' ? .55 : 1};
      if(age>=5000)return blendFaceFrames(pose,neutral,ease(Math.min(1,(age-5000)/260)));
    }
    return reduceMotion.matches ? pose : blendFaceFrames(playback.from,pose,ease(Math.min(1,age/260)));
  }
  const restTaskBody={x:0,tilt:0,xScale:1,yScale:1,height:0};
  function blendTaskBody(from,to,weight) {
    return Object.fromEntries(Object.keys(restTaskBody).map(key=>[key,from[key]+(to[key]-from[key])*weight]));
  }
  function sampleTaskTrack(stops,t) {
    let index=1;
    while(index<stops.length-1 && t>stops[index][0])index++;
    const a=stops[index-1],b=stops[index],k=ease((t-a[0])/(b[0]-a[0]));
    return a.slice(1).map((value,i)=>value+(b[i+1]-value)*k);
  }
  function taskPose(name,t) {
    const clamp=value=>Math.max(0,Math.min(1,value));
    if(name==='building') {
      const [yaw,pitch,interest]=sampleTaskTrack([
        [0,8,-10,0],[.08,8,-10,0],[.30,16,-16,0],[.36,10,-12,0],
        [.57,15,-18,0],[.62,9,-20,0],[.72,16,-20,0],[.80,8,-4,1],
        [.90,8,-4,1],[1,8,-10,0]
      ],t);
      return {yaw,pitch,interest,clear:1-ease(clamp((t-.94)/.06)),
        drawing:[[.08,.30],[.36,.57],[.62,.72]].map(([start,end])=>clamp((t-start)/(end-start))),
        body:{...restTaskBody,tilt:2*(1-.5*interest),x:-8,xScale:1.01,yScale:1.01}};
    }
    if(name==='coding') {
      // Short typing bursts alternate with a visible pondering pause and review.
      const [yaw,pitch,typed,ponder,interest]=sampleTaskTrack([
        [0,8,-12,0,0,0],[.12,11,-12,.35,0,0],[.19,11,-12,.35,1,0],
        [.27,6,2,.35,1,0],[.34,12,-12,.6,0,0],[.43,16,-12,1,0,0],
        [.49,8,-16,1,0,0],[.66,16,-16,2,0,0],[.72,8,-20,2,0,0],
        [.84,16,-20,3,0,0],[.92,10,-6,3,0,1],[1,8,-12,0,0,0]
      ],t);
      return {yaw,pitch,typed,ponder,interest,clear:1-ease(clamp((t-.94)/.06)),
        body:{...restTaskBody,x:-8,tilt:1.8*(1-.65*ponder),xScale:1.012,yScale:1.012}};
    }
    if(name==='tools') {
      const [yaw,pitch,waiting,interest,lean]=sampleTaskTrack([
        [0,8,-9,0,0,.2],[.08,14,-12,0,0,.6],
        [.40,14,-12,0,0,.6],[.46,14,-12,0,0,.6],
        [.54,9,-7,1,1,.2],[.66,9,-7,1,1,.2],
        [.74,14,-12,0,0,.6],[1,8,-9,0,0,.2]
      ],t);
      // Constant ~44 degrees/second while processing, with the inspection pause.
      // A half-turn is seamless because the rounded eight-tooth gear is symmetric.
      const turn=180/.72*(Math.min(t,.46)+Math.max(0,t-.74));
      return {yaw,pitch,turn,waiting,interest,
        body:{...restTaskBody,x:5*lean,tilt:3*lean,xScale:1+.012*lean,yScale:1+.012*lean}};
    }
    // Start looking slightly down and lower the complete face once per line.
    const [yaw,pitch,interest]=sampleTaskTrack([
      [0,8,-4,0],[.08,8,-4,0],[.24,16,-4,0],
      [.29,8,-8,0],[.45,16,-8,0],
      [.50,8,-12,0],[.68,16,-12,0],[.75,16,-12,0],
      [.83,9,-6,1],[.88,9,-6,1],[.96,8,-4,0],[1,8,-4,0]
    ],t);
    return {yaw,pitch,interest,
      body:{...restTaskBody,x:-8,tilt:2.2,xScale:1.015,yScale:1.015}};
  }
  function sampleActivity(now,playback=activity,fromBody=playback?.fromBody) {
    if (!playback || !active || document.hidden) return null;
    if (playback.ending!==null) {
      const weight=reduceMotion.matches ? 0 : 1-ease(Math.min(1,(now-playback.ending)/320));
      return {...playback.last,weight:playback.last.weight*weight,body:blendTaskBody(restTaskBody,playback.last.body,weight)};
    }
    const elapsed=Math.max(0,now-playback.start);
    const name=playback.name,duration=activityDurations[name];
    const t=reduceMotion.matches ? {building:.78,reading:.36,coding:.84,tools:.6}[name]
      : playback.oneShot ? Math.min(1,elapsed/duration) : (elapsed%duration)/duration;
    const sample=taskPose(name,t),weight=reduceMotion.matches ? 1 : ease(Math.min(1,elapsed/420));
    return {...sample,name,t,yaw:sample.yaw*Math.PI/180,pitch:sample.pitch*Math.PI/180,weight,
      body:reduceMotion.matches ? restTaskBody : blendTaskBody(fromBody || restTaskBody,sample.body,weight)};
  }
  function sampleAvatarActivity(avatar,now) {
    return avatar.randomTask ? sampleActivity(now,avatar.randomTask)
      : sampleActivity(now,activity,avatar.activityBodyFrom || activity?.fromBody);
  }
  function activityFaceFrame(avatar,sample) {
    let face=expressions.blend(expressions.presets.focused,expressions.presets.curious,.22*sample.interest);
    if(sample.name==='building')face=expressions.blend(expressions.presets.focused,expressions.presets.listening,.75*sample.interest);
    if(sample.name==='coding')face=expressions.blend(face,expressions.presets.thinking,.65*sample.ponder);
    if(sample.name==='tools')face=expressions.blend(expressions.blend(expressions.presets.focused,expressions.presets.curious,.8*sample.waiting),expressions.presets.listening,sample.interest);
    const pose={face,name:sample.name,neutral:false,observing:false,
      lookYaw:0,lookPitch:0,mouthRoundness:0,emotionYaw:sample.yaw,emotionPitch:sample.pitch,
      taskPitch:sample.name==='tools' ? 0 : sample.pitch*1.5,
      mouthYawScale:.55,mouthPitchScale:.65,browYawScale:1};
    return blendFaceFrames(avatar.activityFrom,pose,sample.weight);
  }
  function renderActivityProps(avatar,sample,now) {
    const props={reading:avatar.page,building:avatar.building,coding:avatar.editor,tools:avatar.tools};
    Object.values(props).forEach(prop=>{prop.setAttribute('display','none');prop.setAttribute('opacity','0');});
    function show(pose) {
      if(!pose || pose.weight<=0)return;
      const {name,weight}=pose,prop=props[name];
      prop.setAttribute('display','inline');prop.setAttribute('opacity',String(weight));
      // Documents stay upright and still; only the avatar follows the scan.
      const place=(x,y,scale,lift=12)=>prop.setAttribute('transform',
        `translate(${x} ${y+lift*(1-weight)}) scale(${scale*(.92+.08*weight)})`);
      if(name==='reading') {
        // The larger document remains readable when the complete avatar is 40–48px.
        place(262,220,1.85,14);
      } else if(name==='building') {
        place(262,222,1.75);
        avatar.blueprintLines.forEach(line=>{
          const length=Number(line.getAttribute('stroke-dasharray'));
          const stage=Number(line.getAttribute('data-blueprint-stage'));
          const distance=pose.drawing[stage]*Number(line.getAttribute('data-blueprint-total'));
          const progress=ease(Math.max(0,Math.min(1,(distance-Number(line.getAttribute('data-blueprint-offset')))/length)));
          line.setAttribute('stroke-dashoffset',String((1-progress)*length));
          line.setAttribute('opacity',String((progress>0 ? 1 : 0)*pose.clear));
        });
      } else if(name==='coding') {
        place(262,228,1.65);
        avatar.codeLines.forEach((line,i)=>{
          const progress=Math.max(0,Math.min(1,pose.typed-i)),x=i===1 ? 26 : 15;
          line.setAttribute('opacity',String((progress>0 ? 1 : 0)*pose.clear));
          line.setAttribute('d',`M${x} ${50+18*i} H${x+62*progress}`);
        });
        const row=Math.min(2,Math.floor(pose.typed)),progress=Math.max(0,Math.min(1,pose.typed-row));
        const x=(row===1 ? 26 : 15)+62*progress+5,y=50+18*row;
        avatar.cursor.setAttribute('d',`M${x} ${y-6} V${y+6}`);
        avatar.cursor.setAttribute('opacity',String((reduceMotion.matches || Math.floor(pose.t*6200/450)%2===0 ? 1 : .15)*pose.clear));
      } else {
        place(244,252,1.5);
        avatar.gear.setAttribute('transform',`rotate(${pose.turn} 50 50)`);
      }
    }
    const outgoing=avatar.outgoingTask || outgoingActivity;
    if(active && !document.hidden && outgoing && outgoing.sample.name!==sample?.name) {
      const weight=reduceMotion.matches ? 0 : 1-ease(Math.min(1,(now-outgoing.start)/320));
      show({...outgoing.sample,weight:outgoing.sample.weight*weight});
    }
    show(sample);
  }
  function renderAvatars() {
    const shared=sharedFaceFrame(),now=performance.now();
    avatars.forEach(avatar=>{
      const task=sampleAvatarActivity(avatar,now);
      const taskPlaying=(avatar.randomTask || activity)?.ending===null;
      const pose=task && taskPlaying ? activityFaceFrame(avatar,task) : randomFaceFrame(avatar,now,shared);
      avatar.faceFrame=pose;
      lookYaw=pose.lookYaw;lookPitch=pose.lookPitch;mouthRoundness=pose.mouthRoundness;
      emotionYaw=pose.emotionYaw;emotionPitch=pose.emotionPitch;
      let face=pose.face;
      if (avatar.spinEyes>0) face={...face,eyes:expressions.blend(face,expressions.presets.happy,avatar.spinEyes).eyes};
      setBody(avatar,pose);
      if (pose.neutral) {
        if (avatar.spinEyes>0) face.eyes.forEach((eye,i)=>drawGlyph(avatar.eyes[i],eye,eyeLookDegrees/faceLookDegrees,{eye:true,blinkScale:avatar.blinkScale}));
        else renderEyes(avatar);
        renderMouth(avatar);
      } else renderExpression(avatar,face,pose);
      expressions.parts.forEach(part=>{
        const glyph=face.extras[part];
        const offsetY=part==='halo' ? Math.min(...avatar.points.map(p=>p[1]))-14 : 0;
        const browMotion=part.startsWith('brow-') ? {orbitYawScale:pose.browYawScale,orbitPitchScale:1} : {};
        drawGlyph(avatar.extras[part],glyph,part==='halo' ? bodyLookDegrees/faceLookDegrees : eyeLookDegrees/faceLookDegrees,{offsetY,...browMotion});
        // Mouth details yield to the O, then return to the selected expression.
        if (['tongue','tongue-mark','teeth'].includes(part))avatar.extras[part].setAttribute('opacity',String(glyph.opacity*(1-mouthRoundness)));
      });
      if (avatar.faceVisibility<1) [avatar.mouth,...avatar.eyes,...Object.values(avatar.extras)].forEach(node=>{
        node.setAttribute('opacity',String(Number(node.getAttribute('opacity'))*avatar.faceVisibility));
      });
      renderActivityProps(avatar,task,now);
    });
    lookYaw=shared.lookYaw;lookPitch=shared.lookPitch;mouthRoundness=shared.mouthRoundness;
    emotionYaw=shared.emotionYaw;emotionPitch=shared.emotionPitch;
  }
  function updateLook(t) {
    const open=ease(Math.min(1,t/.08));
    emotionYaw=lookFromEmotionYaw*(1-open);
    emotionPitch=lookFromEmotionPitch*(1-open);
    emotionResolution=lookFromEmotionResolution*(1-open);
    lookFaceWeight=lookFromFaceWeight+(1-lookFromFaceWeight)*open;
    const pose=sampleLook(t,{yaw:lookFromYaw,pitch:lookFromPitch,mouth:lookFromMouth});
    lookYaw=pose.yaw;lookPitch=pose.pitch;mouthRoundness=pose.mouth;
  }
  function sampleLook(t,from={yaw:0,pitch:0,mouth:0}) {
    const maxYaw=faceLookDegrees*Math.PI/180;
    // Notice a high detail, scan across, then inspect the lower surroundings.
    // Holds let each glance read as observation rather than a continuous swivel.
    const stops=[
      [0,from.yaw,from.pitch,from.mouth],
      [.2,.8*maxYaw,.08,.7],[.3,.8*maxYaw,.08,.7],
      [.4,-.65*maxYaw,.04,.05],[.48,-.65*maxYaw,.04,.05],
      [.58,-.5*maxYaw,-.11,.45],[.66,-.5*maxYaw,-.11,.45],
      [.76,.55*maxYaw,-.07,.1],[.84,.55*maxYaw,-.07,.1],
      [1,0,0,0]
    ];
    for (let i=1;i<stops.length;i++) {
      const a=stops[i-1], b=stops[i];
      if (t<=b[0]) {
        const k=ease(Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0]))));
        return {yaw:a[1]+(b[1]-a[1])*k,pitch:a[2]+(b[2]-a[2])*k,mouth:a[3]+(b[3]-a[3])*k};
      }
    }
    return {yaw:0,pitch:0,mouth:0};
  }
  function wake() {
    if (!destroyed && active && !document.hidden && !frame) frame=requestAnimationFrame(tick);
  }
  function jumpPose(t) {
    if (t>=1) return {height:0,xScale:1,yScale:1};
    let height=0, stretch=1;
    if (t<.18) stretch=1-.12*ease(t/.18);
    else if (t<.24) stretch=.88+.22*ease((t-.18)/.06);
    else if (t<.76) {
      const flight=(t-.24)/.52;
      height=52*4*flight*(1-flight);
      stretch=1+.10*Math.pow(2*flight-1,2);
    }
    else if (t<.86) stretch=1.10-.26*ease((t-.76)/.10);
    else if (t<.94) stretch=.84+.185*ease((t-.86)/.08);
    else stretch=1.025-.025*ease((t-.94)/.06);
    return {height,xScale:1/Math.sqrt(stretch),yScale:stretch};
  }
  function bouncePose(t) {
    if (t>=1) return {height:0,xScale:1,yScale:1};
    const hop=Math.floor(t*4), progress=t*4-hop;
    let height=0, stretch=1;
    if (progress<.8) {
      const flight=progress/.8;
      height=[38,15,8,4][hop]*4*flight*(1-flight);
      stretch=1+.06*Math.sin(Math.PI*flight);
    } else {
      const landing=(progress-.8)/.2;
      stretch=1-[.10,.07,.04,.025][hop]*Math.sin(Math.PI*landing);
    }
    return {height,xScale:1/Math.sqrt(stretch),yScale:stretch};
  }
  // Each track describes a complete gesture and ends at the same resting pose.
  // Columns: time, horizontal offset, tilt, horizontal scale, vertical scale,
  // optional lift, left-edge anchoring, and center-pivot weight. Flight arcs
  // add height; center pivots keep full turns steady instead of ground-bobbing.
  const movements={
    'enter-up':{duration:2000},
    lean:{duration:1800,track:[
      [0,0,0,1,1],[.28,16,6,1.16,1.16],[.62,16,6,1.16,1.16],[1,0,0,1,1]
    ]},
    'hop-return':{duration:3000,track:[
      [0,0,0,1,1],[.05,0,0,1.045,.91],[.09,0,-2,.98,1.05],
      [.23,0,-2,.92,.92,7],[.265,0,-2,.965,.825,7],[.30,0,-2,.90,.965,7],
      [.44,0,-3,.84,.84,14],[.475,0,-3,.88,.75,14],[.51,0,-3,.82,.885,14],
      [.65,0,-4,.76,.76,21],[.685,0,-4,.80,.68,21],[.72,0,-4,.74,.80,21],
      [.92,0,0,1,1],[.955,0,0,1.08,.87],[1,0,0,1,1]
    ],flights:[[.09,.23,22],[.30,.44,22],[.51,.65,22],[.72,.92,36]]},
    shuffle:{duration:2400,track:[
      [0,0,0,1,1],[.08,-8,-3,1.02,.96],[.24,34,6,1,1],
      [.28,34,0,1.025,.96],[.44,68,6,1,1],
      [.48,68,0,1.025,.96],[.64,102,6,1,1],[.68,102,0,1.035,.94],
      [.72,102,-4,.99,1.03],[.94,0,0,1,1],[.97,0,0,1.04,.93],[1,0,0,1,1]
    ],flights:[[.08,.24,10],[.28,.44,8],[.48,.64,8],[.72,.94,12]]},
    'jump-spin':{duration:1200},
    'vertical-spin':{duration:1800}
  };
  function gesturePose(kind,t) {
    if (kind==='handoff')return {x:0,rotation:0,xScale:1,yScale:1,height:0};
    if (kind==='enter-up') {
      const settle=Math.max(0,Math.min(1,(t-.78)/.22));
      const stretch=1+.045*Math.sin(2*Math.PI*settle)*Math.sin(Math.PI*settle);
      return {x:0,rotation:0,xScale:1/Math.sqrt(stretch),yScale:stretch,height:0,
        entry:1-ease(Math.max(0,Math.min(1,(t-.74)/.04))),entryProgress:t,risePhase:t*Math.PI*2.6,
        arrivalFace:ease(Math.max(0,Math.min(1,(t-.46)/.14)))};
    }
    if (kind==='jump-spin') {
      const progress=Math.max(0,Math.min(1,(t-.34)/.32));
      const centerWeight=ease(Math.max(0,Math.min(1,(t-.30)/.04)))
        *ease(Math.max(0,Math.min(1,(.70-t)/.04)));
      return {...jumpPose(t),rotation:progress>=1 ? 0 : 180*(1-Math.cos(Math.PI*progress)),
        centerWeight,centerGroundWeight:1};
    }
    if (kind==='vertical-spin') {
      const enter=ease(Math.max(0,Math.min(1,(t-.08)/.20)));
      const exit=ease(Math.max(0,Math.min(1,(.92-t)/.20)));
      return {x:0,rotation:0,xScale:1,yScale:1,height:0,
        yaw:180*(1-Math.cos(Math.PI*Math.min(1,t/.92))),vortex:enter*exit,vortexPhase:t*Math.PI*4};
    }
    const {track,flights=[]}=movements[kind];
    let index=1;
    while (index<track.length-1 && t>track[index][0]) index++;
    const from=track[index-1], to=track[index];
    const progress=Math.max(0,Math.min(1,(t-from[0])/(to[0]-from[0])));
    const weight=ease(progress);
    const values=[1,2,3,4,5,6,7].map(i=>(from[i]??0)+((to[i]??0)-(from[i]??0))*weight);
    let height=values[4];
    for (const [takeoff,landing,peak] of flights) {
      if (t<=takeoff || t>=landing) continue;
      const flight=(t-takeoff)/(landing-takeoff);
      height+=peak*4*flight*(1-flight);
    }
    return {x:values[0],rotation:values[1],xScale:values[2],yScale:values[3],height,edgeWeight:values[5],centerWeight:values[6]};
  }
  function tick(now) {
    const completed=[];
    frame=0;
    if (!active || document.hidden) return;
    const dt=lastTime===null ? 0 : Math.min(50,now-lastTime);
    lastTime=now;
    expireExpression(now);
    advanceExpression(now);
    if (activity && activity.ending!==null && now-activity.ending>=320) activity=null;
    if (outgoingActivity && now-outgoingActivity.start>=320)outgoingActivity=null;
    avatars.forEach(avatar=>{
      if (avatar.randomTask?.ending===null && !reduceMotion.matches && now-avatar.randomTask.start>=activityDurations[avatar.randomTask.name]) {
        stopRandomTask(avatar,avatar.randomTask.start+activityDurations[avatar.randomTask.name]);
      }
      if (avatar.randomTask?.ending!=null && now-avatar.randomTask.ending>=320)avatar.randomTask=null;
      if (avatar.outgoingTask && now-avatar.outgoingTask.start>=320)avatar.outgoingTask=null;
      const task=sampleAvatarActivity(avatar,now);
      const {character,face,groundY,points,action}=avatar;
      if(!action && !reduceMotion.matches)avatar.idleElapsed+=dt;
      const idleHeight=10*(1-Math.cos(avatar.idleElapsed/avatar.idlePeriod*Math.PI*2+avatar.idlePhase))
        *ease(Math.min(1,avatar.idleElapsed/1200));
      let pose={x:0,rotation:0,yaw:0,vortex:0,vortexPhase:0,entry:0,entryProgress:0,risePhase:0,arrivalFace:1,edgeWeight:0,centerWeight:0,centerGroundWeight:0,xScale:1,yScale:1,height:reduceMotion.matches ? 0 : idleHeight};
      avatar.spinEyes=0;
      if (action) {
        const t=Math.min(1,(now-action.start)/action.duration);
        const moving=action.kind==='jump' ? jumpPose(t) : action.kind==='bounce' ? bouncePose(t) : gesturePose(action.kind,t);
        pose={x:0,rotation:0,yaw:0,vortex:0,vortexPhase:0,entry:0,entryProgress:0,risePhase:0,arrivalFace:1,edgeWeight:0,centerWeight:0,centerGroundWeight:0,...moving};
        const closeEyes=action.kind==='enter-up' ? 1-ease(Math.max(0,Math.min(1,(t-.80)/.15)))
          : ['jump-spin','vertical-spin'].includes(action.kind)
            ? ease(Math.min(1,t/.10))*ease(Math.min(1,(1-t)/.10)) : 0;
        avatar.spinEyes=closeEyes;
        if (action.from) {
          const weight=ease(Math.min(1,(now-action.start)/120));
          for (const key of Object.keys(pose)) {
            let delta=pose[key]-action.from[key];
            // Interrupt a turn along its nearest visual angle, preserving
            // the current pose at the click without unwinding whole turns.
            if ((key==='rotation' || key==='yaw') && weight<1) delta=((delta+180)%360+360)%360-180;
            if ((key==='vortexPhase' || key==='risePhase') && weight<1) delta=((delta+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;
            pose[key]=action.from[key]+delta*weight;
          }
          avatar.spinEyes=action.fromSpinEyes+(closeEyes-action.fromSpinEyes)*weight;
        }
        if (t===1) {
          pose.rotation=((pose.rotation%360)+360)%360;
          pose.yaw=((pose.yaw%360)+360)%360;
          if(action.kind!=='handoff')completed.push(action.kind);
          avatar.action=null; avatar.spinEyes=0;
        }
      }
      avatar.movementPose={...pose};
      if (task) {
        pose.rotation+=task.body.tilt;
        pose.x+=task.body.x;
        pose.xScale*=task.body.xScale;
        pose.yScale*=task.body.yScale;
        pose.height+=task.body.height;
      }
      const {x,rotation,yaw,vortex,yScale,height,edgeWeight,centerWeight,centerGroundWeight}=pose;
      const facing=Math.cos(yaw*Math.PI/180);
      const yawScale=Math.abs(facing)<.025 ? (facing<0 ? -.025 : .025) : facing;
      const xScale=pose.xScale*(yawScale*(1-vortex)+vortex);
      const angle=rotation*Math.PI/180;
      // Pin the lowest point of each tilted silhouette to its own ground.
      const bottom=rotation ? Math.max(...points.map(([px,py])=>px*xScale*Math.sin(angle)+py*yScale*Math.cos(angle))) : groundY*yScale;
      const left=edgeWeight ? Math.min(...points.map(([px,py])=>px*xScale*Math.cos(angle)-py*yScale*Math.sin(angle))) : 0;
      const wallOffset=-200-left;
      const tilt=rotation ? ` rotate(${rotation})` : '';
      const centerOffset=groundY*(1-yScale)*centerGroundWeight;
      avatar.bodyTransform={x:200+x+edgeWeight*wallOffset,y:205-height+(groundY-bottom)*(1-centerWeight)+centerOffset*centerWeight,xScale,yScale,angle};
      character.setAttribute('transform',`translate(${avatar.bodyTransform.x} ${avatar.bodyTransform.y})${tilt} scale(${xScale} ${yScale})`);
      const faceOpacity=ease(Math.max(0,Math.min(1,(facing-.02)/.18)))*(1-vortex)*pose.arrivalFace;
      avatar.faceVisibility=faceOpacity;
      face.setAttribute('opacity',String(faceOpacity));
      face.setAttribute('display',faceOpacity>0 ? 'inline' : 'none');
    });
    avatars.forEach(avatar=>{
      if (!reduceMotion.matches && now>=avatar.nextBlink && avatar.blinkStart===null) {
        avatar.blinkStart=now;
        avatar.nextBlink=now+2200+Math.random()*1000;
      }
      if (avatar.blinkStart!==null) {
        const t=Math.min(1,(now-avatar.blinkStart)/190);
        avatar.blinkScale=1-.94*Math.sin(Math.PI*t);
        if (t===1) { avatar.blinkStart=null; avatar.blinkScale=1; }
      }
    });
    if (lookStart!==null) {
      const t=Math.min(1,(now-lookStart)/5600);
      updateLook(t);
      if (t===1) {
        lookStart=null; lookYaw=0; lookPitch=0; mouthRoundness=0;lookFaceWeight=0;
        onExpressionChange(selectedExpression==='default' ? null : selectedExpression);
        emotionStart=now; emotionFromYaw=0; emotionFromPitch=0;
      }
    } else updateEmotion(now);
    renderAvatars();
    [...new Set(completed)].forEach(onMotionComplete);
    if (!reduceMotion.matches || avatars.some(avatar=>avatar.action || avatar.blinkStart!==null) || lookStart!==null || faceTransition) wake();
  }
  function scheduleBlinks(now,delay=1200,jitter=1800) {
    avatars.forEach(avatar=>{
      avatar.blinkStart=null;avatar.blinkScale=1;
      avatar.nextBlink=now+delay+Math.random()*jitter;
    });
  }
  function selectExpression(name,now,preserveLook=false) {
    handoffRandomFaces(now);
    advanceExpression(now);
    currentFace=presentedFace();emotionResolution=0;
    emotionFromYaw=emotionYaw;emotionFromPitch=emotionPitch;emotionStart=now;
    selectedExpression=name;
    faceTransition=reduceMotion.matches || !active || document.hidden ? null : {from:currentFace,start:now};
    if (!faceTransition) {currentFace=expressions.presets[name];emotionYaw=0;emotionPitch=0;}
    if (!preserveLook) {lookStart=null;lookYaw=0;lookPitch=0;mouthRoundness=0;lookFaceWeight=0;}
    scheduleBlinks(now,1800,1000);
    clearTimeout(expressionTimer);expressionTimer=null;
    expressionDeadline=name==='default' ? null : now+5000;
    if (expressionDeadline!==null) expressionTimer=setTimeout(()=>{
      expressionTimer=null;expireExpression(performance.now());wake();
    },5000);
    if(bindControls)demo.querySelectorAll('[data-flat-expression]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.flatExpression===name)));
    onExpressionChange(name==='default' ? null : name);
    renderAvatars();
    wake();
  }
  function expireExpression(now) {
    if (expressionDeadline===null || now<expressionDeadline) return;
    const deadline=expressionDeadline;
    selectExpression('default',deadline,true);
    advanceExpression(now);
    if (lookStart===null) updateEmotion(now);
    renderAvatars();
  }
  function express(name) {
    if(destroyed || !expressions.presets[name] || name==='default')return;
    stopActivity(performance.now(),false);
    avatars.forEach(avatar=>stopRandomTask(avatar,performance.now(),false));
    automaticFaces=false;
    selectExpression(name,performance.now());
  }
  if(bindControls)demo.querySelectorAll('[data-flat-expression]').forEach(button=>listen(button,'click',()=>express(button.dataset.flatExpression)));
  function handoffRandomFaces(now) {
    avatars.forEach(avatar=>{
      if(avatar.facial)avatar.facial={mode:'handoff',start:now,from:avatar.faceFrame || sharedFaceFrame()};
    });
  }
  function shuffledFaces(choices) {
    const bag=[...choices];
    for(let j=bag.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[bag[j],bag[k]]=[bag[k],bag[j]];}
    return bag;
  }
  function nextFacialChoice(avatar) {
    if(!avatar.faceBag?.length){
      avatar.faceBag=shuffledFaces(facialChoices);
      if(avatar.faceBag.at(-1)===avatar.facial?.name){
        [avatar.faceBag[0],avatar.faceBag[avatar.faceBag.length-1]]=[avatar.faceBag.at(-1),avatar.faceBag[0]];
      }
    }
    return avatar.faceBag.pop();
  }
  function beginAutomaticFace(avatar,name,now,from) {
    avatar.facial={mode:'random',name,start:now,from,pause:350+Math.random()*650};
  }
  function startAutomaticFaces(now) {
    if(!automaticFaces || !active || document.hidden || (activity && activity.ending===null))return;
    let bag=[];
    avatars.forEach(avatar=>{
      if(avatar.randomTask?.ending===null)return;
      if(!bag.length)bag=shuffledFaces(facialChoices);
      const name=nextInitialFace ? nextInitialFace(facialChoices) : bag.pop();
      avatar.faceBag=shuffledFaces(facialChoices.filter(choice=>choice!==name));
      beginAutomaticFace(avatar,name,now,avatar.faceFrame || sharedFaceFrame());
    });
    renderAvatars();wake();
  }
  function notifyActivity(name) {
    if(bindControls)demo.querySelectorAll('[data-flat-activity]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.flatActivity===name)));
    onActivityChange(name);
  }
  function stopActivity(now,resume=true) {
    if (!activity || activity.ending!==null) return;
    const last=sampleActivity(now);
    avatars.forEach(avatar=>{
      avatar.facial={mode:'handoff',start:now,from:avatar.faceFrame || sharedFaceFrame()};
    });
    activity=last && !reduceMotion.matches ? {...activity,ending:now,last} : null;
    notifyActivity(null);
    if (resume) startAutomaticFaces(now);
  }
  function setActivity(name) {
    if (destroyed || (name!==null && !activityNames.includes(name)))return;
    const now=performance.now();
    if (name===null || (activity?.name===name && activity.ending===null))stopActivity(now);
    else {
      const previous=sampleActivity(now);
      const local=avatars.map(avatar=>sampleAvatarActivity(avatar,now));
      const from=avatars.map(avatar=>avatar.faceFrame || sharedFaceFrame());
      selectExpression('default',now);
      outgoingActivity=previous && previous.name!==name ? {sample:previous,start:now} : null;
      activity={name,start:now,ending:null,fromBody:previous?.body};
      avatars.forEach((avatar,i)=>{
        avatar.outgoingTask=local[i] && local[i].name!==name ? {sample:local[i],start:now} : null;
        avatar.activityBodyFrom=local[i]?.body;
        avatar.randomTask=null;
        avatar.activityFrom=from[i];avatar.facial=null;
        if(avatar.action && !reduceMotion.matches)startMovement(avatar,'handoff',now);
      });
      notifyActivity(name);
    }
    renderAvatars();wake();
  }
  function resumeActivity(now) {
    if (!activity) return;
    if (activity.ending!==null) {activity=null;return;}
    activity.start=now;
    activity.fromBody=null;
    avatars.forEach(avatar=>{avatar.activityBodyFrom=null;avatar.activityFrom=avatar.faceFrame || sharedFaceFrame();});
  }
  if(bindControls)demo.querySelectorAll('[data-flat-activity]').forEach(button=>listen(button,'click',()=>setActivity(button.dataset.flatActivity)));
  function startMovement(avatar,kind,now) {
    const from=(kind!=='enter-up' || avatar.action || avatar.randomTask || activity || avatar.outgoingTask)
      && avatar.movementPose ? {...avatar.movementPose} : null;
    avatar.idleElapsed=0;
    avatar.action={kind,start:now,duration:kind==='handoff' ? 120 : movements[kind]?.duration || (kind==='jump' ? 1200 : 1400),
      from,fromSpinEyes:avatar.spinEyes};
  }
  function stopRandomTask(avatar,now,resume=true) {
    const playback=avatar.randomTask;
    if(!playback || playback.ending!==null)return;
    const last=sampleActivity(now,playback);
    const from=avatar.faceFrame || sharedFaceFrame();
    avatar.randomTask=last && !reduceMotion.matches ? {...playback,ending:now,last} : null;
    avatar.facial={mode:'handoff',start:now,from};
    if(resume && automaticFaces)beginAutomaticFace(avatar,nextFacialChoice(avatar),now,from);
  }
  function randomMovements(now) {
    const choices=['jump','bounce',...Object.keys(movements),...activityNames];
    let bag=[];
    avatars.forEach(avatar=>{
      if (!bag.length) {
        bag=[...choices];
        for (let i=bag.length-1;i>0;i--) {
          const j=Math.floor(Math.random()*(i+1));
          [bag[i],bag[j]]=[bag[j],bag[i]];
        }
      }
      const choice=nextRandomChoice ? nextRandomChoice(choices) : bag.pop();
      if(activityNames.includes(choice)) {
        const previous=sampleAvatarActivity(avatar,now);
        avatar.outgoingTask=previous && previous.name!==choice ? {sample:previous,start:now} : null;
        avatar.activityFrom=avatar.faceFrame || sharedFaceFrame();
        avatar.randomTask={name:choice,start:now,ending:null,fromBody:previous?.body,oneShot:true};
        avatar.facial=null;
        if(avatar.action && !reduceMotion.matches)startMovement(avatar,'handoff',now);
      } else if(!reduceMotion.matches) startMovement(avatar,choice,now);
    });
  }
  function play(kind) {
    if(destroyed)return;
    const now=performance.now();
    if(kind!=='blink') {
      stopActivity(now,kind!=='look');
      avatars.forEach(avatar=>stopRandomTask(avatar,now,kind!=='look'));
    }
    if (kind==='blink') avatars.forEach(avatar=>{avatar.blinkStart=now;});
    else if (kind==='look') {
      automaticFaces=false;
      handoffRandomFaces(now);
      lookFromYaw=lookYaw; lookFromPitch=lookPitch; lookFromMouth=mouthRoundness;
      lookFromFaceWeight=lookFaceWeight;
      lookFromEmotionYaw=emotionYaw;lookFromEmotionPitch=emotionPitch;
      lookFromEmotionResolution=emotionResolution;
      lookStart=now;
      onExpressionChange('look');
    }
    else if (kind==='random') randomMovements(now);
    else if ((kind==='jump' || kind==='bounce' || movements[kind]) && !reduceMotion.matches)
      avatars.forEach(avatar=>startMovement(avatar,kind,now));
    wake();
  }
  if(bindControls)demo.querySelectorAll('[data-flat-action]').forEach(button=>listen(button,'click',()=>play(button.dataset.flatAction)));
  function resetTransient() {
    if (faceTransition) { currentFace=expressions.presets[selectedExpression]; faceTransition=null; }
    lookStart=null; lastTime=null;outgoingActivity=null;
    avatars.forEach(avatar=>{
      const {character,face}=avatar;
      avatar.action=null; avatar.movementPose=null; avatar.spinEyes=0; avatar.faceVisibility=1;
      avatar.idleElapsed=0;avatar.bodyTransform=null;
      avatar.facial=null;
      avatar.randomTask=null;avatar.outgoingTask=null;avatar.activityBodyFrom=null;
      avatar.blinkStart=null;avatar.blinkScale=1;avatar.nextBlink=Infinity;
      character.setAttribute('transform','translate(200 205)');
      face.setAttribute('opacity','1');
      face.setAttribute('display','inline');
    });
    lookYaw=0; lookPitch=0; mouthRoundness=0;lookFaceWeight=0;
    emotionStart=null;emotionYaw=0;emotionPitch=0;emotionFromYaw=0;emotionFromPitch=0;
    emotionResolution=0;
    renderAvatars();
  }
  const controller={
    play,
    express,
    setActivity,
    ensureActivity(name) {
      if ((activity?.ending===null ? activity.name : null)!==name)setActivity(name);
    },
    setExpression(name) {
      if(destroyed)return;
      if(name==='look'){play('look');return;}
      if(name!=='auto' && name!=='neutral'){express(name);return;}
      if(name==='auto' && automaticFaces)return;
      const now=performance.now();
      stopActivity(now,false);
      avatars.forEach(avatar=>stopRandomTask(avatar,now,false));
      automaticFaces=name==='auto';
      selectExpression('default',now);
      if(automaticFaces)startAutomaticFaces(now);
    },
    getState() {
      return {expression:lookStart!==null ? 'look' : selectedExpression==='default' ? null : selectedExpression,
        activity:activity?.ending===null ? activity.name : null,automaticFaces};
    },
    activate() {
      if (destroyed || active) return;
      active=true; const now=performance.now(); scheduleBlinks(now);
      expireExpression(now);
      emotionStart=now;
      resumeActivity(now);
      startAutomaticFaces(now);
      wake();
    },
    deactivate() {
      active=false; cancelAnimationFrame(frame); frame=0;
      resetTransient();
    },
    destroy() {
      if(destroyed)return;
      destroyed=true;active=false;cancelAnimationFrame(frame);frame=0;
      clearTimeout(expressionTimer);expressionTimer=null;expressionDeadline=null;
      selectedExpression='default';currentFace=expressions.presets.default;faceTransition=null;
      activity=null;
      resetTransient();
      removers.splice(0).forEach(remove=>remove());
    }
  };
  listen(document,'visibilitychange',()=>{
    if (document.hidden) { cancelAnimationFrame(frame); frame=0; resetTransient(); }
    else if (active) { const now=performance.now();expireExpression(now);scheduleBlinks(now);emotionStart=now;resumeActivity(now);startAutomaticFaces(now);wake(); }
  });
  listen(reduceMotion,'change',()=>{ const now=performance.now();resetTransient();scheduleBlinks(now);resumeActivity(now);startAutomaticFaces(now);wake(); });
  renderAvatars();
  return controller;
}
