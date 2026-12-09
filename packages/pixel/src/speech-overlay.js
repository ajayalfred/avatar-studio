import {SPEECH_ARROW_PATHS, SPEECH_ARROW_SIZE} from './speech-shape.js';

const documents = new WeakMap();
const opposite = {top:'bottom',right:'left',bottom:'top',left:'right'};
const clamp = (value,min,max) => Math.max(min,Math.min(Math.max(min,max),value));
const inset = 8, gap = SPEECH_ARROW_SIZE + 2;

// Work in viewport coordinates so portaled bubbles escape clipped/transformed
// cards. Shift along the viewport edge and flip only when the preferred side
// cannot fit and its opposite has more room.
export function speechOverlayPlacement(anchor,bubble,viewport,position,insets) {
  const bounds = {left:anchor.left+anchor.width*insets.left, right:anchor.right-anchor.width*insets.right,
    top:anchor.top+anchor.height*insets.top, bottom:anchor.bottom-anchor.height*insets.bottom};
  const cx=(bounds.left+bounds.right)/2, cy=(bounds.top+bounds.bottom)/2;
  const space={top:bounds.top-viewport.top-gap,bottom:viewport.bottom-bounds.bottom-gap,
    left:bounds.left-viewport.left-gap,right:viewport.right-bounds.right-gap};
  let side=position;
  const dimension=position==='top'||position==='bottom' ? bubble.height : bubble.width;
  if (space[side]<dimension+inset && space[opposite[side]]>space[side]) side=opposite[side];
  let x = side==='left' ? bounds.left-bubble.width-gap : side==='right' ? bounds.right+gap : cx-bubble.width/2;
  let y = side==='top' ? bounds.top-bubble.height-gap : side==='bottom' ? bounds.bottom+gap : cy-bubble.height/2;
  x=clamp(x,viewport.left+inset,viewport.right-bubble.width-inset);
  y=clamp(y,viewport.top+inset,viewport.bottom-bubble.height-inset);
  return {x,y,side,arrowX:clamp(cx-x,18,bubble.width-18),arrowY:clamp(cy-y,18,bubble.height-18)};
}

function createOverlayDocument(doc) {
  const win=doc.defaultView, entries=new Set(), targets=new WeakMap();
  let frame=null;
  function update(entry) {
    const {anchor,bubble,position,insets}=entry;
    const a=anchor.getBoundingClientRect(), b=bubble.getBoundingClientRect();
    const visible=entry.visible && !doc.hidden && a.width>0 && a.height>0 && !anchor.closest('[hidden]');
    bubble.style.visibility=visible ? 'visible' : 'hidden';
    if (!visible) return;
    const vv=win.visualViewport;
    const viewport={left:vv?.offsetLeft||0,top:vv?.offsetTop||0,
      right:(vv?.offsetLeft||0)+(vv?.width||win.innerWidth),bottom:(vv?.offsetTop||0)+(vv?.height||win.innerHeight)};
    const p=speechOverlayPlacement(a,b,viewport,position,insets), arrow=bubble.querySelector('[data-speech-arrow]');
    bubble.style.left=`${p.x}px`;bubble.style.top=`${p.y}px`;bubble.dataset.speechSide=p.side;
    const vertical=p.side==='top'||p.side==='bottom';
    arrow.setAttribute('viewBox',vertical ? '0 0 12 6' : '0 0 6 12');
    arrow.querySelector('path').setAttribute('d',SPEECH_ARROW_PATHS[opposite[p.side]]);
    Object.assign(arrow.style,{top:'',right:'',bottom:'',left:'',transform:'',
      width:vertical?'12px':'6px',height:vertical?'6px':'12px'},vertical
      ? {[p.side==='top'?'top':'bottom']:'calc(100% - 1px)',left:`${p.arrowX}px`,transform:'translateX(-50%)'}
      : {[p.side==='left'?'left':'right']:'calc(100% - 1px)',top:`${p.arrowY}px`,transform:'translateY(-50%)'});
  }
  const flush=()=>{frame=null;for(const entry of entries)update(entry);};
  const schedule=()=>{if(frame===null)frame=win.requestAnimationFrame(flush);};
  const resize=typeof win.ResizeObserver==='function' ? new win.ResizeObserver(schedule) : null;
  const observer=typeof win.IntersectionObserver==='function' ? new win.IntersectionObserver(changes=>{
    for(const change of changes){const entry=targets.get(change.target);if(entry)entry.visible=change.isIntersecting;}
    schedule();
  }) : null;
  doc.addEventListener('scroll',schedule,{capture:true,passive:true});
  doc.addEventListener('visibilitychange',schedule);
  win.addEventListener('resize',schedule,{passive:true});
  win.visualViewport?.addEventListener('resize',schedule,{passive:true});
  win.visualViewport?.addEventListener('scroll',schedule,{passive:true});
  return {
    add(anchor,bubble,options) {
      const entry={anchor,bubble,...options,visible:true};
      entries.add(entry);targets.set(anchor,entry);resize?.observe(anchor);resize?.observe(bubble);observer?.observe(anchor);
      const raise=()=>{bubble.style.zIndex='2147483647';};
      const lower=()=>{bubble.style.zIndex='2147483000';};
      const interactionTarget=anchor.closest('button, a, [tabindex]')||anchor;
      interactionTarget.addEventListener('pointerenter',raise);interactionTarget.addEventListener('pointerleave',lower);
      interactionTarget.addEventListener('focusin',raise);interactionTarget.addEventListener('focusout',lower);
      update(entry);
      return ()=>{
        if(!entries.delete(entry))return;
        targets.delete(anchor);resize?.unobserve(anchor);resize?.unobserve(bubble);observer?.unobserve(anchor);
        interactionTarget.removeEventListener('pointerenter',raise);interactionTarget.removeEventListener('pointerleave',lower);
        interactionTarget.removeEventListener('focusin',raise);interactionTarget.removeEventListener('focusout',lower);
        if(entries.size)return;
        if(frame!==null)win.cancelAnimationFrame(frame);
        resize?.disconnect();observer?.disconnect();
        doc.removeEventListener('scroll',schedule,true);doc.removeEventListener('visibilitychange',schedule);
        win.removeEventListener('resize',schedule);win.visualViewport?.removeEventListener('resize',schedule);
        win.visualViewport?.removeEventListener('scroll',schedule);documents.delete(doc);
      };
    },
  };
}

export function bindSpeechOverlay(anchor,bubble,options) {
  const doc=anchor.ownerDocument;
  let shared=documents.get(doc);
  if(!shared)documents.set(doc,shared=createOverlayDocument(doc));
  return shared.add(anchor,bubble,options);
}
