// Facial glyph geometry and pure expression samplers. See docs/SVG_AVATAR_ANIMATION.md.
  const DARK='#19151d';
  const PARTS=['brow-left','brow-right','tear-left','tear-right','sweat','tongue','tongue-mark','teeth','halo'];
  const samples=96;
  const mix=(a,b,t)=>a+(b-a)*t;
  function resample(points) {
    const lengths=[0];
    for (let i=0;i<points.length;i++) {
      const a=points[i],b=points[(i+1)%points.length];
      lengths.push(lengths[i]+Math.hypot(b[0]-a[0],b[1]-a[1]));
    }
    const total=lengths[lengths.length-1];
    if (!total) return Array.from({length:samples},()=>points[0].slice());
    let index=0;
    return Array.from({length:samples},(_,i)=>{
      const distance=i*total/samples;
      while (lengths[index+1]<distance) index++;
      const k=(distance-lengths[index])/(lengths[index+1]-lengths[index] || 1);
      const a=points[index],b=points[(index+1)%points.length];
      return [mix(a[0],b[0],k),mix(a[1],b[1],k)];
    });
  }
  function ellipse(x,y,rx,ry) {
    return Array.from({length:samples},(_,i)=>{
      const a=i*Math.PI*2/samples;
      return [x+rx*Math.cos(a),y+ry*Math.sin(a)];
    });
  }
  function cubic(start,segments) {
    const points=[];
    for (const [c1,c2,end] of segments) {
      for (let i=0;i<24;i++) {
        const t=i/24,u=1-t;
        points.push([0,1].map(j=>u*u*u*start[j]+3*u*u*t*c1[j]+3*u*t*t*c2[j]+t*t*t*end[j]));
      }
      start=end;
    }
    return resample(points);
  }
  function curve(a,b,c,d) {
    return Array.from({length:41},(_,i)=>{
      const t=i/40,u=1-t;
      return [0,1].map(j=>u*u*u*a[j]+3*u*u*t*b[j]+3*u*t*t*c[j]+t*t*t*d[j]);
    });
  }
  function stroke(line,width) {
    const radius=width/2, normals=line.map((p,i)=>{
      const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)];
      const length=Math.hypot(b[0]-a[0],b[1]-a[1]) || 1;
      return [-(b[1]-a[1])/length,(b[0]-a[0])/length];
    });
    const points=line.map((p,i)=>[p[0]+normals[i][0]*radius,p[1]+normals[i][1]*radius]);
    function cap(point,normal) {
      const a=Math.atan2(normal[1],normal[0]);
      for(let i=1;i<=12;i++)points.push([point[0]+radius*Math.cos(a-i*Math.PI/12),point[1]+radius*Math.sin(a-i*Math.PI/12)]);
    }
    cap(line[line.length-1],normals[normals.length-1]);
    for(let i=line.length-2;i>=0;i--)points.push([line[i][0]-normals[i][0]*radius,line[i][1]-normals[i][1]*radius]);
    cap(line[0],normals[0].map(v=>-v));
    return resample(points);
  }
  const arc=(x,y,width,bend,thickness=7)=>stroke(curve([x-width/2,y],[x-width/6,y+bend],[x+width/6,y+bend],[x+width/2,y]),thickness);
  const collapse=()=>Array.from({length:samples},()=>[1.382,30]);
  const translate=(points,x,y)=>points.map(p=>[p[0]+x,p[1]+y]);
  function glyph(contours=[],color=DARK,opacity=1,blinkable=1) {
    return {contours:[contours[0] ? resample(contours[0]) : collapse(),contours[1] ? resample(contours[1]) : collapse()],color,opacity,blinkable};
  }
  function capsule(x,y) {
    const radius=14, halfStem=11; // 28 wide, 50 tall; keep circular caps.
    const points=[];
    for(const cap of [1,-1])for(let i=0;i<=36;i++){
      const a=i*Math.PI/36+(cap===1?0:Math.PI);
      points.push([x+radius*Math.cos(a),y+cap*halfStem+radius*Math.sin(a)]);
    }
    return points;
  }
  function alignContour(points,reference) {
    const area=contour=>contour.reduce((sum,p,i)=>{
      const q=contour[(i+1)%contour.length];return sum+p[0]*q[1]-q[0]*p[1];
    },0);
    if (area(points)*area(reference)<0) points=points.slice().reverse();
    let offset=0,best=Infinity;
    for(let start=0;start<points.length;start++){
      const distance=reference.reduce((sum,p,i)=>{
        const q=points[(i+start)%points.length];return sum+(p[0]-q[0])**2+(p[1]-q[1])**2;
      },0);
      if(distance<best){best=distance;offset=start;}
    }
    return points.map((_,i)=>points[(i+offset)%points.length]);
  }
  function colorMix(a,b,t) {
    const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
    const from=rgb(a),to=rgb(b);
    return '#'+from.map((v,i)=>Math.round(mix(v,to[i],t)).toString(16).padStart(2,'0')).join('');
  }
  function blendGlyph(a,b,t) {
    return {contours:a.contours.map((line,i)=>line.map((p,j)=>[mix(p[0],b.contours[i][j][0],t),mix(p[1],b.contours[i][j][1],t)])),
      color:colorMix(a.color,b.color,t),opacity:mix(a.opacity,b.opacity,t),blinkable:mix(a.blinkable,b.blinkable,t)};
  }
export const createFlatExpressions=({mouthSmile,mouthOffsetX,mouthOffsetY,mouthO})=>{
    const values=mouthSmile.match(/-?\d*\.?\d+/g).map(Number);
    const segments=[];
    for(let i=2;i<values.length;i+=6)segments.push([values.slice(i,i+2),values.slice(i+2,i+4),values.slice(i+4,i+6)]);
    const smile=translate(cubic(values.slice(0,2),segments),mouthOffsetX,mouthOffsetY);
    const oSegments=[];
    for(let i=2;i<mouthO.length;i+=6)oSegments.push([mouthO.slice(i,i+2),mouthO.slice(i+2,i+4),mouthO.slice(i+4,i+6)]);
    const lookMouth=translate(cubic(mouthO.slice(0,2),oSegments),mouthOffsetX,mouthOffsetY);
    const neutral={eyes:[glyph([capsule(-28.618,6.469)]),glyph([capsule(31.382,6.469)])],
      mouth:glyph([smile]),mouthStroke:5,extras:Object.fromEntries(PARTS.map(part=>[part,glyph([],DARK,0)]))};
    function face() {return {...neutral,eyes:neutral.eyes.slice(),extras:{...neutral.extras}};}
    const presets={default:neutral};
    // Small, monochrome changes keep the companion calm at small display sizes.
    let f=face();
    f.eyes=[-28.618,31.382].map((x,i)=>{
      const eye=glyph([arc(x,12,36,-20,10)],DARK,1,0);
      // Corresponding contour points let each pill bend into its rounded arch.
      eye.contours[0]=alignContour(eye.contours[0],neutral.eyes[i].contours[0]);
      return eye;
    });
    f.mouth=glyph([arc(1.382,57,42,23,7)]);f.mouthStroke=0;
    f.mouth.contours[0]=alignContour(f.mouth.contours[0],neutral.mouth.contours[0]);
    presets.happy=f;
    const beaming={...f,extras:{...f.extras}};
    beaming.eyes=[-28.618,31.382].map((x,i)=>{
      const eye=glyph([arc(x,10,36,-24,10)],DARK,1,0);
      eye.contours[0]=alignContour(eye.contours[0],f.eyes[i].contours[0]);
      return eye;
    });
    beaming.mouth=glyph([cubic([-24,53],[
      [[-11,60],[14,60],[27,53]],
      [[25,77],[15,86],[1.382,86]],
      [[-12,86],[-23,77],[-24,53]]
    ])]);
    beaming.mouth.contours[0]=alignContour(beaming.mouth.contours[0],f.mouth.contours[0]);

    f=face();
    f.extras['brow-right']=glyph([arc(31,-35,28,-8,5)]);
    f.mouth=glyph([ellipse(1.382,63,8,10)]);f.mouthStroke=0;
    presets.curious=f;

    f=face();
    f.extras['brow-left']=glyph([stroke(curve([-44,-31],[-36,-34],[-25,-32],[-16,-27]),4.5)]);
    f.extras['brow-right']=glyph([stroke(curve([19,-27],[28,-32],[39,-34],[47,-31]),4.5)]);
    f.mouth=glyph([arc(1.382,63,25,4,6)]);f.mouthStroke=0;
    presets.focused=f;

    f=face();
    f.eyes=neutral.eyes.map(eye=>({...eye,contours:eye.contours.map(line=>translate(line,-5,-6))}));
    f.extras['brow-left']=glyph([arc(-28.618,-40,28,-10,5)]);
    f.extras['brow-right']=glyph([stroke(curve([18,-33],[26,-36],[40,-36],[46,-30]),5)]);
    f.mouth=glyph([stroke(curve([-2,65],[5,57],[14,68],[23,61]),7)]);f.mouthStroke=0;
    presets.thinking=f;
    f=face();
    f.eyes=[neutral.eyes[0],presets.happy.eyes[1]];
    f.mouth=glyph([stroke(curve([-18,57],[-7,68],[11,66],[23,51]),6.5)]);f.mouthStroke=0;
    f.mouth.contours[0]=alignContour(f.mouth.contours[0],neutral.mouth.contours[0]);
    presets.wink=f;

    f=face();
    f.eyes=neutral.eyes.map(eye=>({...eye,contours:eye.contours.map(line=>translate(line,0,-5))}));
    f.extras['brow-left']=glyph([arc(-28.618,-38,28,-9,4.5)]);
    f.extras['brow-right']=glyph([arc(31.382,-38,28,-9,4.5)]);
    f.mouth=glyph([ellipse(1.382,62,10,13.5)]);f.mouthStroke=0;
    presets.aha=f;
    const knowing=face();
    knowing.extras['brow-right']=glyph([arc(31.382,-32,27,-6,4.5)]);
    knowing.mouth=glyph([stroke(curve([-20,57],[-9,73],[12,72],[24,53]),7)]);knowing.mouthStroke=0;
    knowing.mouth.contours[0]=alignContour(knowing.mouth.contours[0],f.mouth.contours[0]);

    f=face();
    f.extras['brow-left']=glyph([arc(-28.618,-32,27,-6,4.5)]);
    f.extras['brow-right']=glyph([arc(31.382,-32,27,-6,4.5)]);
    f.mouth=glyph([arc(1.382,61,32,8,6)]);f.mouthStroke=0;
    presets.listening=f;
    const attentive={...f,eyes:f.eyes.slice(),extras:{...f.extras}};
    attentive.extras['brow-right']=glyph([arc(31.382,-37,27,-8,4.5)]);

    f=face();
    f.eyes=[-28.618,31.382].map((x,i)=>{
      const eye=glyph([arc(x,0,28,-5,8)],DARK,1,0);
      eye.contours[0]=alignContour(eye.contours[0],neutral.eyes[i].contours[0]);
      return eye;
    });
    f.mouth=glyph([arc(1.382,51,40,15,6.5)]);f.mouthStroke=0;
    f.mouth.contours[0]=alignContour(f.mouth.contours[0],neutral.mouth.contours[0]);
    presets.reassure=f;
    const satisfied=face();
    satisfied.extras['brow-left']=glyph([arc(-28.618,-31,28,-5,4.5)]);
    satisfied.extras['brow-right']=glyph([arc(31.382,-31,28,-5,4.5)]);
    satisfied.mouth=glyph([arc(1.382,60,30,15,6)]);satisfied.mouthStroke=0;
    const resolutions={
      happy:{face:beaming,stops:[[0,0],[.16,1],[.32,1],[.45,.65],[.56,.85],[.7,.35],[.84,0],[1,0]]},
      thinking:{face:satisfied,start:.84,end:.96},
      wink:{face:neutral,start:.04,end:.10},
      aha:{face:knowing,start:.22,end:.43},
      listening:{face:attentive,stops:[[0,0],[.16,.45],[.36,.45],[.48,1],[.70,1],[.90,0],[1,0]]}
    };
    function blend(a,b,t) {
      return {eyes:a.eyes.map((eye,i)=>blendGlyph(eye,b.eyes[i],t)),mouth:blendGlyph(a.mouth,b.mouth,t),mouthStroke:mix(a.mouthStroke,b.mouthStroke,t),
        extras:Object.fromEntries(PARTS.map(part=>[part,blendGlyph(a.extras[part],b.extras[part],t)]))};
    }
    const motions={
      aha:{duration:4400,stops:[[0,0,0],[.12,4,7],[.24,4,7],[.40,0,2],[.55,0,0],[1,0,0]]},
      listening:{duration:4400,stops:[[0,0,0],[.16,-4,3],[.36,-4,3],[.48,2,2],[.70,2,2],[.85,0,0],[1,0,0]]},
      reassure:{duration:3000,stops:[
        [0,0,0],[.10,0,-7],[.20,0,1.5],
        [.32,0,-6.5],[.44,0,1],[.56,0,-5.5],[.68,0,0],[1,0,0]
      ]},
      wink:{duration:4400,stops:[[0,0,0],[.04,2,1],[.10,0,0],[1,0,0]]},
      happy:{duration:4400,stops:[
        [0,0,0],[.16,0,4.5],[.3,0,4.5],[.42,3,3.5],[.52,3,3.5],
        [.64,-2,3],[.73,-2,3],[.88,0,1],[1,0,0]
      ]},
      thinking:{duration:4400,stops:[
        [0,0,0],[.13,-8,6],[.38,-8,6],[.46,8,7],[.7,8,7],
        [.77,6,6],[.84,6,6],[.96,0,0],[1,0,0]
      ]},
      curious:{duration:4400,stops:[[0,0,0],[.26,12,6],[.42,12,6],[.68,-7,3],[.8,-7,3],[1,0,0]]},
      focused:{duration:4400,stops:[
        [0,0,0],[.12,-6,-7],
        [.2,-2,-7],[.23,-2,-7],[.31,3,-7],[.34,3,-7],[.4,7,-7],[.43,7,-7],
        [.49,-6,-10],[.57,-1,-10],[.6,-1,-10],[.68,4,-10],[.71,4,-10],[.77,7,-10],[.8,7,-10],
        [.86,-5,-12],[.92,2,-12],[.95,2,-12],[1,0,0]
      ]}
    };
    return {presets,motions,resolutions,parts:PARTS,blend,lookMouth:resample(lookMouth)};
  };
