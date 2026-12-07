// Small physical metaphors: one dominant object and a few purposeful pixel beats.
export function drawPromptScene(c, action, step) {
  const {rect,dot,outline,shade,base,light,ink}=c;
  const grow=step<4?step:7-step;
  if(action==='percolating'){
    rect(outline,4,3,12,13);rect('_paper',5,4,11,11);rect(shade,5,10,11,12);
    rect(outline,3,2,13,3);rect(outline,3,13,13,14);
    rect(outline,13,5,15,10);rect('_paper',13,6,14,9);
    dot(base,7,9-step%4);dot(base,9,7-step%3);
  }else if(action==='puzzling'){
    rect(outline,2,3,13,13);rect('_paper',3,4,12,12);
    for(let i=0;i<3;i++){const y=5+i*3;rect('_line',4,y,11,y);const x=4+(step+i*2)%7;rect(i===1?'_gold':base,x,y-1,x+1,y+1);}
  }else if(action==='working'){
    // A broad circular loading arc, with a rotating gap and a brighter leading edge.
    for(let y=0;y<c.n;y++)for(let x=0;x<c.n;x++){
      const dx=(x+.5)*16/c.n-8,dy=(y+.5)*16/c.n-8;
      const radius=Math.hypot(dx,dy);
      if(radius<=7.4)c.put(c.pad+x,c.pad+y,'_paper');
      if(radius<3||radius>5.5)continue;
      const sector=Math.floor((Math.atan2(dy,dx)+Math.PI*2)/(Math.PI/4))%8;
      const phase=(sector-step+8)%8;
      if(phase<2)continue;
      const color=phase===2?light:phase===3?base:outline;
      c.put(c.pad+x,c.pad+y,color);
    }
  }else if(action==='cooking'){
    rect(outline,1,7,14,9);rect(outline,2,9,13,14);rect('_paper',3,9,12,13);
    rect('_gold',2,8,13,8);rect(outline,0,8,1,9);rect(outline,14,8,15,9);
    const dx=grow>1?1:0;for(let i=0;i<5;i++)dot(ink,8+dx+i%2,4+i);
    dot('_crease',5,5-step%2);dot('_crease',11,4-step%2);
  }else if(action==='crunching'){
    rect(outline,2,2,13,14);rect('_paper',3,3,12,13);rect(ink,3,3,12,5);
    for(let i=0;i<4;i++)dot(i===step%4?'_gold':light,5+i*2,4);
    for(const[x,y]of[[4,7],[9,7],[4,10],[9,10]])rect(x===4&&step%2?'_gold':shade,x,y,x+2,y+1);
    rect(base,3,13,12,13);
  }else if(action==='brewing'){
    rect(outline,6,1,9,6);rect('_paper',7,2,8,6);
    for(let y=6;y<=12;y++){const spread=Math.floor((y-5)/2);rect(outline,6-spread,y,9+spread,y);rect('_paper',7-spread,y,8+spread,y);}
    rect(outline,3,13,12,14);rect(base,4,10,11,13);rect(light,5,9,10,9);
    dot('_paper',7,12-step%3);dot('_paper',9,10-step%3);
  }else if(action==='noodling'){
    rect(outline,2,8,13,9);rect('_paper',3,9,12,10);rect(outline,3,11,12,11);
    rect('_paper',4,11,11,12);rect(outline,4,13,11,13);rect(outline,6,14,9,14);
    for(let i=0;i<3;i++)for(let y=5+(i+step)%3;y<10;y++)dot('_gold',5+i*2+(y+step)%2,y);
    for(let i=0;i<6;i++){dot(ink,8+i,2+i);dot(shade,9+i,2+i);}
    // Keep the front lip continuous and thick enough to survive small-grid fitting.
    rect(outline,2,8,13,9);
  }else return false;
  return true;
}
