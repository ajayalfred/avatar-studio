/** Repeat action -> reaction using the illustration's existing paths and props only. */
export const DATA_FLOWS={
  'daily-briefing':{duration:7600,stages:['Screen prepares','Briefing writes','Checks complete','Ready again']},
  'message-trigger':{duration:7200,stages:['Message arrives','Bell rings','Checklist completes','Ready again']},
  'ticket-to-task':{duration:7600,stages:['Issue prepares','Plane carries','Task completes','Ready again']},
  'agent-dispatch':{duration:9000,stages:['Clock dispatches','Workers execute','Results complete','Ready again']},
  'overnight-run':{duration:8000,stages:['Night trigger','Screen processes','Run completes','Ready again']},
  'run-history':{duration:8200,stages:['Clock starts run','Rows record','History completes','Ready again']},
};
export function sampleDataFlow(scene,timeMs,entranceMs,reduced=false){
  const flow=DATA_FLOWS[scene],active=!reduced&&timeMs>=entranceMs;
  const cycle=active?((timeMs-entranceMs)%flow.duration)/flow.duration:0;
  const index=Math.min(3,Math.floor(cycle*4));
  return{active,cycle,index,progress:cycle*4-index,stage:flow.stages[index]};
}
const clamp=value=>Math.max(0,Math.min(1,value));
/** Every animated node below already belongs to the retained source drawing. */
export function bindDataFlow(host,scene){
  const root=host.querySelector('svg');
  const measure=node=>typeof node.getTotalLength==='function'?node.getTotalLength():Number(node.dataset.length)||100;
  const capture=selector=>[...host.querySelectorAll(selector)].map((node,index)=>({node,index,length:measure(node),dash:node.getAttribute('stroke-dasharray')||'none'}));
  const source=capture('[data-flow-source]'),work=capture('[data-flow-work]'),results=capture('[data-flow-result]');
  const transfers=capture('[data-flow-transfer]').map(item=>({...item,window:item.node.dataset.flowTransfer.split(',').map(Number)}));
  const draw=(items,progress)=>items.forEach(({node,index,length})=>{
    const amount=clamp(progress*items.length-index);
    node.setAttribute('stroke-dasharray',amount===1?'none':`${length} ${length}`);
    node.setAttribute('stroke-dashoffset',length*(1-amount));node.setAttribute('visibility',amount>0?'visible':'hidden');
  });
  return(time,entrance,reduced=false)=>{
    const pose=sampleDataFlow(scene,time,entrance,reduced);
    root.setAttribute('data-flow-stage',pose.active?pose.stage:'rest');
    if(!pose.active)return pose;
    draw(source,pose.index===0?pose.progress:1);
    draw(work,pose.index===1?pose.progress:pose.index===0?1:1);
    if(pose.index===1)draw(results,Math.max(0,1-pose.progress*5));
    else draw(results,pose.index===2?pose.progress:1);
    for(const{node,length,dash,window:[start,end]}of transfers){
      const sending=pose.cycle>=start&&pose.cycle<end;
      node.setAttribute('stroke-dasharray',sending?'3 8':dash);
      node.setAttribute('stroke-dashoffset',sending?-length*(pose.cycle-start)/(end-start):0);
      node.setAttribute('visibility','visible');
    }
    return pose;
  };
}
