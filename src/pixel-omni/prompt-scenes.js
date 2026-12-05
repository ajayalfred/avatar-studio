// Small physical metaphors: one dominant object and a few purposeful pixel beats.
export function drawPromptScene(c, action, step) {
  const {rect,dot,circle,outline,shade,base,light,ink}=c;
  const grow=step<4?step:7-step;
  if(action==='percolating'){
    rect(outline,5,3,11,13);rect('_paper',6,4,10,11);rect(shade,6,10,10,12);
    rect(outline,4,2,12,3);rect(outline,4,13,12,14);
    rect(outline,12,5,14,10);rect('_paper',12,6,13,9);
    dot(base,7,9-step%4);dot(base,9,7-step%3);
  }else if(action==='finagling'){
    rect(outline,2,3,13,13);rect('_paper',3,4,12,12);
    for(let i=0;i<3;i++){const y=5+i*3;rect('_line',4,y,11,y);const x=4+(step+i*2)%7;rect(i===1?'_gold':base,x,y-1,x+1,y+1);}
  }else if(action==='whirring'){
    circle(outline,7.5,7.5,5.3);circle(light,7.5,7.5,4.3);
    const blades=step%2?[[4,4,6,5],[10,4,11,6],[9,10,11,11],[4,9,5,11]]:[[7,3,8,6],[9,7,12,8],[7,9,8,12],[3,7,6,8]];
    blades.forEach((b,i)=>rect(i===Math.floor(step/2)?'_gold':shade,...b));rect(ink,7,7,8,8);
  }else if(action==='puzzling'){
    rect(outline,2,6,6,11);rect(base,3,7,5,10);rect(outline,6,8,7,9);dot(light,6,8);
    const x=11-grow;rect(outline,x,6,x+4,11);rect(light,x+1,7,x+3,10);rect('_paper',x,8,x,9);
  }else if(action==='working'){
    rect(outline,3,4,12,12);rect('_paper',4,5,11,11);
    for(let i=0;i<3;i++)rect(i===step%3?base:light,4+i*3,6,5+i*3,8);
    rect(shade,4,10,5+grow*2,10);
  }else if(action==='cooking'){
    rect(outline,2,7,13,9);rect(outline,3,9,12,13);rect(base,4,9,11,12);
    rect('_gold',3,8,12,8);rect(outline,0,8,2,9);rect(outline,13,8,15,9);
    const dx=grow>1?1:0;for(let i=0;i<5;i++)dot(ink,8+dx+i%2,4+i);
    dot('_crease',5,5-step%2);dot('_crease',11,4-step%2);
  }else if(action==='generating'){
    rect(outline,3,7,12,13);rect(shade,4,8,11,12);rect(ink,5,9,10,10);
    const top=5-grow;rect(outline,5,top,10,12);rect('_paper',6,top+1,9,11);
    rect('_line',7,top+3,9,top+3);rect('_line',7,top+5,8,top+5);dot('_gold',11,9);
  }else if(action==='crunching'){
    rect(outline,4,2,11,14);rect('_paper',5,3,10,13);rect(ink,5,3,10,5);
    for(let i=0;i<4;i++)dot(i===step%4?'_gold':light,6+i,4);
    for(const[x,y]of[[5,7],[8,7],[5,10],[8,10]])rect(x===5&&step%2?'_gold':shade,x,y,x+1,y+1);
    rect(base,5,13,10,13);
  }else if(action==='tinkering'){
    // A classic eight-tooth cog: round body, regular teeth and an open axle hole.
    const gear=(cx,cy,radius,angle,color)=>{
      const cells=new Set();
      const pitch=Math.PI/4;
      const vertices=Array.from({length:8},(_,i)=>[
        [-.38,radius-1.4],[-.23,radius],[.23,radius],[.38,radius-1.4],
      ].map(([offset,r])=>{
        const a=angle+(i+offset)*pitch;
        return[cx+r*Math.cos(a),cy+r*Math.sin(a)];
      })).flat();
      // Sample the same rigid profile on each native grid; downsampling a16px
      // mask would fill the axle hole or break teeth at lower detail levels.
      for(let gy=0;gy<c.n;gy++)for(let gx=0;gx<c.n;gx++){
        const x=(gx+.5)*16/c.n-.5,y=(gy+.5)*16/c.n-.5;
        let inside=false;
        for(let i=0,j=vertices.length-1;i<vertices.length;j=i++){
          const[xi,yi]=vertices[i],[xj,yj]=vertices[j];
          if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)inside=!inside;
        }
        if(inside&&Math.hypot(x-cx,y-cy)>2.6)cells.add(`${gx}:${gy}`);
      }
      const neighbors=c.n<=10?[[1,0],[-1,0],[0,1],[0,-1]]:[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
      for(const key of cells){
        const[x,y]=key.split(':').map(Number);
        const rim=neighbors.some(([dx,dy])=>!cells.has(`${x+dx}:${y+dy}`));
        c.put(c.pad+x,c.pad+y,rim?outline:color);
      }
    };
    gear(7.5,7.5,7.8,step*Math.PI/32,base);
  }else if(action==='pondering'){
    // A scalloped brain is the thought bubble itself; a quiet idea travels its folds.
    const rows=[[5,10],[3,12],[2,13],[2,13],[1,14],[1,14],[1,14],[2,13],[2,13],[4,11],[6,9]];
    rows.forEach(([left,right],y)=>{
      rect(outline,left,y+1,right,y+1);
      if(y>0&&y<10)rect(base,left+1,y+1,right-1,y+1);
    });
    rect(light,4,3,6,4);rect(light,9,3,11,4);
    rect(shade,7,2,8,9);
    for(const[x,y]of[[3,5],[4,5],[5,6],[5,7],[3,8],[10,6],[11,5],[12,5],[10,7],[12,8],[6,9],[9,9]])dot(shade,x,y);
    const thoughts=[[4,4],[5,6],[4,8],[6,9],[9,9],[11,8],[10,6],[11,4]];
    dot('_paper',...thoughts[step]);
    dot(outline,4,12);dot(step%4<2?base:light,2,14);
  }else if(action==='brewing'){
    rect(outline,6,1,9,6);rect('_paper',7,2,8,6);
    for(let y=6;y<=12;y++){const spread=Math.floor((y-5)/2);rect(outline,6-spread,y,9+spread,y);rect('_paper',7-spread,y,8+spread,y);}
    rect(outline,3,13,12,14);rect(base,4,10,11,13);rect(light,5,9,10,9);
    dot('_paper',7,12-step%3);dot('_paper',9,10-step%3);
  }else if(action==='noodling'){
    rect(outline,2,8,13,9);rect('_paper',3,9,12,10);rect(outline,3,11,12,11);
    rect(base,4,11,11,12);rect(outline,4,13,11,13);rect(outline,6,14,9,14);
    for(let i=0;i<3;i++)for(let y=5+(i+step)%3;y<10;y++)dot('_gold',5+i*2+(y+step)%2,y);
    for(let i=0;i<6;i++){dot(ink,8+i,2+i);dot(shade,9+i,2+i);}
  }else if(action==='wrangling'){
    // Oversized brackets corral four unruly tiles into a clean, readable grid.
    const t=[0,.2,.65,1,1,1,.65,.2][step];
    const inset=Math.round(t),top=1+inset,bottom=14-inset;
    for(const x of[inset,15-inset]){
      const tip=x<8?x+1:x-1;
      rect(outline,x,top,x,bottom);
      rect(outline,Math.min(x,tip),top,Math.max(x,tip),top);
      rect(outline,Math.min(x,tip),bottom,Math.max(x,tip),bottom);
    }
    const starts=[[2,1],[10,0],[0,10],[11,11]],targets=[[3,3],[9,3],[3,9],[9,9]];
    for(let i=0;i<4;i++){
      const x=Math.round(starts[i][0]*(1-t)+targets[i][0]*t),y=Math.round(starts[i][1]*(1-t)+targets[i][1]*t);
      rect(outline,x,y,x+3,y+3);
      rect([base,'_gold',light,shade][i],x+1,y+1,x+2,y+2);
    }
  }else if(action==='conjuring'){
    const y=10-grow*2,r=1+Math.min(2,grow);
    for(let i=-r;i<=r;i++){dot('_gold',8+i,y);dot('_gold',8,y+i);}
    dot('_paper',8,y);
    rect(outline,5,10,11,14);rect(shade,6,11,10,13);
    rect('_gold',6,11,10,11);rect(outline,2,9,14,10);rect(ink,5,9,11,9);
  }else if(action==='assembling'){
    const block=(x,y,color)=>{rect(outline,x,y,x+4,y+4);rect(color,x+1,y+1,x+3,y+3);};
    block(3,10,base);block(8,10,shade);block(6,2+grow,light);
  }else if(action==='untangling'){
    rect(outline,3,3,12,13);rect('_paper',4,4,11,12);
    const t=grow/3;
    const paths=[[[3,5],[5,5],[5,9],[9,9],[9,5],[12,5]],[[3,11],[6,11],[6,7],[10,7],[10,11],[12,11]]];
    for(let k=0;k<2;k++){
      const points=paths[k].map(([x,y])=>[x,Math.round(y*(1-t)+(k?10:6)*t)]);
      for(let i=1;i<points.length;i++){let[x,y]=points[i-1];const[tx,ty]=points[i];dot(k?'_gold':shade,x,y);while(x!==tx){x+=Math.sign(tx-x);dot(k?'_gold':shade,x,y);}while(y!==ty){y+=Math.sign(ty-y);dot(k?'_gold':shade,x,y);}}
      rect(outline,2,k?10:4,3,k?11:5);rect(outline,12,k?10:4,13,k?11:5);
    }
  }else return false;
  return true;
}
