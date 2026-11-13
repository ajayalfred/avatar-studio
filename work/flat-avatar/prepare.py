from pathlib import Path
import json,math
root=Path(__file__).resolve().parents[2]
out=root/'work/flat-avatar'
d=json.loads((root/'work/felt/reference-measurements.json').read_text())
n=72
points=[]
for i in range(n):
    a=math.tau*i/n;r=d['radii'][i*10]*70
    points.append([round(r*math.cos(a),3),round(-r*math.sin(a),3)])
def path(p):
    s=f'M{p[0][0]:.3f},{p[0][1]:.3f}'
    for i in range(len(p)):
        a,b,c,e=[p[k%len(p)] for k in (i-1,i,i+1,i+2)]
        c1=[b[j]+(c[j]-a[j])/6 for j in (0,1)]
        c2=[c[j]-(e[j]-b[j])/6 for j in (0,1)]
        s+=f'C{c1[0]:.3f},{c1[1]:.3f} {c2[0]:.3f},{c2[1]:.3f} {c[0]:.3f},{c[1]:.3f}'
    return s+'Z'
svg=f'''<svg id="flat-avatar-svg" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="flat-avatar-title">
  <title id="flat-avatar-title">Omnigent flat starfish avatar</title>
  <g id="flat-character" transform="translate(200 205)">
    <path id="flat-body" d="{path(points)}" fill="#e44c9b"/>
    <g id="flat-face" fill="#19151d">
      <g id="flat-look">
        <g id="flat-eye-left" transform="translate(-31.795 14.469)"><ellipse rx="8.26" ry="14.175"/></g>
        <g id="flat-eye-right" transform="translate(34.56 14.469)"><ellipse rx="8.26" ry="14.175"/></g>
      </g>
      <path d="M -14.368 43.223 Q 1.382 65.342 17.132 43.223" fill="none" stroke="#19151d" stroke-width="3" stroke-linecap="round"/>
    </g>
  </g>
</svg>'''
markup=f'''<div id="flat-avatar-demo">
  <div class="flat-stage">{svg}</div>
  <div class="flat-controls" role="group" aria-label="Avatar shape">
    <button type="button" data-flat-shape="starfish" aria-pressed="true">Starfish</button>
    <button type="button" data-flat-shape="circle" aria-pressed="false">Circle</button>
    <button type="button" data-flat-shape="blob" aria-pressed="false">Blob</button>
  </div>
  <div class="flat-controls" role="group" aria-label="Avatar motion">
    <button type="button" data-flat-action="bounce">Bounce</button>
    <button type="button" data-flat-action="squash">Squash</button>
    <button type="button" data-flat-action="stretch">Stretch</button>
    <button type="button" data-flat-action="blink">Blink</button>
    <button type="button" data-flat-action="look">Look</button>
  </div>
</div>'''
(out/'avatar.html').write_text(markup+'\n')
(out/'preview.svg').write_text(svg+'\n')
(out/'star-points.json').write_text(json.dumps(points))
(out/'avatar.js').write_text('''(() => {
  const demo = document.getElementById('flat-avatar-demo');
  if (!demo) return;
  const star = '''+json.dumps(points,separators=(',',':'))+''';
  const count = star.length;
  const shapes = {
    starfish: star,
    circle: star.map((_, i) => { const a=i*2*Math.PI/count; return [128*Math.cos(a),-128*Math.sin(a)]; }),
    blob: star.map((_, i) => { const a=i*2*Math.PI/count; const r=125+10*Math.sin(3*a+.5)+6*Math.cos(2*a); return [r*Math.cos(a),-r*Math.sin(a)]; })
  };
  const body = demo.querySelector('#flat-body');
  const character = demo.querySelector('#flat-character');
  const look = demo.querySelector('#flat-look');
  const eyes = [demo.querySelector('#flat-eye-left'), demo.querySelector('#flat-eye-right')];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let active=false, frame=0, morph=null, action=null, blinkStart=null, lookStart=null;
  let points=star.map(p=>p.slice()), shape='starfish', nextBlink=0, phase=0, lastTime=0;
  const ease = t => t<.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2;
  function path(p) {
    let d=`M${p[0][0].toFixed(2)},${p[0][1].toFixed(2)}`;
    for (let i=0;i<count;i++) {
      const a=p[(i+count-1)%count], b=p[i], c=p[(i+1)%count], e=p[(i+2)%count];
      d+=`C${(b[0]+(c[0]-a[0])/6).toFixed(2)},${(b[1]+(c[1]-a[1])/6).toFixed(2)} ${(c[0]-(e[0]-b[0])/6).toFixed(2)},${(c[1]-(e[1]-b[1])/6).toFixed(2)} ${c[0].toFixed(2)},${c[1].toFixed(2)}`;
    }
    return d+'Z';
  }
  function setEyes(scale=1) {
    eyes[0].setAttribute('transform',`translate(-31.795 14.469) scale(1 ${scale})`);
    eyes[1].setAttribute('transform',`translate(34.56 14.469) scale(1 ${scale})`);
  }
  function wake() {
    if (active && !document.hidden && !frame) frame=requestAnimationFrame(tick);
  }
  function tick(now) {
    frame=0;
    if (!active || document.hidden) return;
    const dt=lastTime ? Math.min(50,now-lastTime) : 0;
    lastTime=now; phase+=dt;
    if (morph) {
      const t=Math.min(1,(now-morph.start)/morph.duration), k=ease(t);
      points=morph.from.map((p,i)=>[p[0]+(morph.to[i][0]-p[0])*k,p[1]+(morph.to[i][1]-p[1])*k]);
      body.setAttribute('d',path(points));
      if (t===1) morph=null;
    }
    let xScale=1,yScale=1,y=reduceMotion.matches ? 0 : Math.sin(phase/1050)*1.5;
    if (action) {
      const t=Math.min(1,(now-action.start)/action.duration), s=Math.sin(Math.PI*t);
      if (action.kind==='bounce') {
        y-=32*s;
        xScale=1-.07*s; yScale=1+.09*s;
        if (t>.78) { const land=Math.sin((t-.78)/.22*Math.PI); xScale+=.14*land; yScale-=.13*land; }
      } else if (action.kind==='squash') { xScale=1+.22*s; yScale=1-.22*s; }
      else { xScale=1-.16*s; yScale=1+.22*s; }
      if (t===1) action=null;
    }
    character.setAttribute('transform',`translate(200 ${205+y}) scale(${xScale} ${yScale})`);
    if (!reduceMotion.matches && now>=nextBlink && blinkStart===null) { blinkStart=now; nextBlink=now+4000+Math.random()*1800; }
    if (blinkStart!==null) {
      const t=Math.min(1,(now-blinkStart)/190);
      setEyes(1-.94*Math.sin(Math.PI*t));
      if (t===1) { blinkStart=null; setEyes(); }
    }
    if (lookStart!==null) {
      const t=Math.min(1,(now-lookStart)/1250);
      look.setAttribute('transform',`translate(${5*Math.sin(t*2*Math.PI)} ${-1.5*Math.sin(t*Math.PI)})`);
      if (t===1) { lookStart=null; look.removeAttribute('transform'); }
    }
    if (!reduceMotion.matches || morph || action || blinkStart!==null || lookStart!==null) wake();
  }
  demo.querySelectorAll('[data-flat-shape]').forEach(button=>button.addEventListener('click',()=>{
    const next=button.dataset.flatShape;
    if (next===shape && !morph) return;
    shape=next;
    demo.querySelectorAll('[data-flat-shape]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    if (reduceMotion.matches) { points=shapes[next].map(p=>p.slice()); body.setAttribute('d',path(points)); morph=null; }
    else morph={from:points.map(p=>p.slice()),to:shapes[next],start:performance.now(),duration:650};
    wake();
  }));
  demo.querySelectorAll('[data-flat-action]').forEach(button=>button.addEventListener('click',()=>{
    const kind=button.dataset.flatAction, now=performance.now();
    if (kind==='blink') blinkStart=now;
    else if (kind==='look') lookStart=now;
    else if (!reduceMotion.matches) action={kind,start:now,duration:kind==='bounce'?850:700};
    wake();
  }));
  function resetTransient() {
    action=null; blinkStart=null; lookStart=null; lastTime=0;
    character.setAttribute('transform','translate(200 205)');
    look.removeAttribute('transform'); setEyes();
  }
  window.flatAvatar={
    activate() {
      if (active) return;
      active=true; const now=performance.now(); nextBlink=now+1700;
      if (!reduceMotion.matches) action={kind:'bounce',start:now,duration:850};
      wake();
    },
    deactivate() {
      active=false; cancelAnimationFrame(frame); frame=0;
      if (morph) { points=shapes[shape].map(p=>p.slice()); body.setAttribute('d',path(points)); morph=null; }
      resetTransient();
    }
  };
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) { cancelAnimationFrame(frame); frame=0; resetTransient(); }
    else if (active) { nextBlink=performance.now()+2000; wake(); }
  });
  reduceMotion.addEventListener('change',()=>{ resetTransient(); wake(); });
})();
''')
