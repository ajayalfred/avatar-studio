// Append-only word streaming. A single timeout per document schedules the next
// word, with punctuation pauses. Existing words and their DOM nodes never replay.
const documents = new WeakMap();
export const SPEECH_WORD_INTERVAL = 110;
export function speechWordDelay(text) {
  const word=text.trimEnd().match(/\S+$/u)?.[0]||'';
  return SPEECH_WORD_INTERVAL + Math.min(60,Math.max(0,word.length-4)*6)
    + (/[.!?…][”"')\]]*$/u.test(word) || /\n\s*$/u.test(text) ? 220 : /[,;:][”"')\]]*$/u.test(word) ? 90 : 0);
}

function cancelReveals(entry) {
  for(const animation of entry.animations) animation.cancel();
  entry.animations.clear();
}
function append(entry,end,animate=false) {
  const {node,state,message}=entry;
  let offset=state.end;
  for(const match of message.slice(offset,end).matchAll(/\s+|\S+/gu)) {
    const value=match[0];
    if(/^\s/u.test(value)) node.append(node.ownerDocument.createTextNode(value));
    else if(offset>0 && !/\s/u.test(message[offset-1]) && node.lastElementChild)
      node.lastElementChild.append(node.ownerDocument.createTextNode(value));
    else {
      const word=node.ownerDocument.createElement('span');word.dataset.speechWord='';word.textContent=value;node.append(word);
      if(animate && typeof word.animate==='function') {
        const animation=word.animate([{opacity:0},{opacity:1}],{duration:120,easing:'ease-out'});
        entry.animations.add(animation);
        animation.onfinish=()=>{animation.cancel();entry.animations.delete(animation);};
      }
    }
    offset+=value.length;
  }
  state.end=end;
  node.dataset.speechStream=end>=message.length ? 'complete' : 'streaming';
}

function createStreamDocument(doc) {
  const win=doc.defaultView, entries=new Set(), targets=new WeakMap();
  const media=win?.matchMedia?.('(prefers-reduced-motion: reduce)');
  const now=()=>win.performance.now();
  let timer=null;
  function syncEntry(entry,time) {
    if(media?.matches) {cancelReveals(entry);append(entry,entry.message.length);}
    const running=entry.visible && !doc.hidden && entry.state.end<entry.message.length;
    if(!running) {
      if(entry.due!==null)entry.remaining=Math.max(0,entry.due-time);
      entry.due=null;if(!entry.visible || doc.hidden)cancelReveals(entry);
    } else if(entry.due===null) {
      entry.due=time+(entry.remaining??speechWordDelay(entry.message.slice(0,entry.state.end)));
      entry.remaining=null;
    }
  }
  function schedule() {
    if(timer!==null)win.clearTimeout(timer);
    timer=null;
    const due=Math.min(...[...entries].map(entry=>entry.due??Infinity));
    if(Number.isFinite(due))timer=win.setTimeout(tick,Math.max(0,due-now()));
  }
  function tick() {
    timer=null;
    const time=now();
    for(const entry of entries) {
      if(entry.due===null || entry.due>time+1)continue;
      const end=entry.ends.find(end=>end>entry.state.end && /\S/u.test(entry.message.slice(entry.state.end,end)))??entry.message.length;
      append(entry,end,true);entry.due=null;entry.remaining=null;syncEntry(entry,time);
    }
    schedule();
  }
  const observer=typeof win?.IntersectionObserver==='function' ? new win.IntersectionObserver(changes=>{
    const time=now();
    for(const change of changes) {
      const entry=targets.get(change.target);
      if(entry) {entry.visible=change.isIntersecting;syncEntry(entry,time);}
    }
    schedule();
  },{rootMargin:'32px'}) : null;
  const sync=()=>{const time=now();for(const entry of entries)syncEntry(entry,time);schedule();};
  doc.addEventListener('visibilitychange',sync);
  if(media?.addEventListener)media.addEventListener('change',sync);else media?.addListener?.(sync);
  return {
    add(entry) {
      entry.visible=!observer;entry.due=null;
      entries.add(entry);targets.set(entry.visibilityTarget,entry);observer?.observe(entry.visibilityTarget);syncEntry(entry,now());schedule();
      return ()=>{
        if(!entries.delete(entry))return;
        entry.state.remaining=entry.state.end<entry.message.length
          ? (entry.due===null ? entry.remaining : Math.max(0,entry.due-now())) : null;
        cancelReveals(entry);observer?.unobserve(entry.visibilityTarget);targets.delete(entry.visibilityTarget);
        if(entries.size){schedule();return;}
        if(timer!==null)win.clearTimeout(timer);
        observer?.disconnect();doc.removeEventListener('visibilitychange',sync);
        if(media?.removeEventListener)media.removeEventListener('change',sync);else media?.removeListener?.(sync);
        documents.delete(doc);
      };
    },
  };
}

export function bindSpeechStream(node,message,{enabled=true,state={},identity,visibilityTarget=node}={}) {
  const continues=state.identity===identity && typeof state.message==='string' && message.startsWith(state.message);
  const previous=continues ? state.message.slice(0,state.end) : '';
  if(!continues || state.node!==node || node.textContent!==previous) {
    node.replaceChildren();state.end=0;
    const restored={node,state,message:previous,animations:new Set()};
    if(previous)append(restored,previous.length);
  }
  if(!continues)state.remaining=null;
  state.message=message;state.identity=identity;state.node=node;
  const entry={node,state,message,visibilityTarget,remaining:state.remaining??null,
    ends:[...message.matchAll(/\S+\s*/gu)].map(match=>match.index+match[0].length),animations:new Set()};
  if(!enabled) {state.remaining=null;append(entry,message.length);return;}
  // Paint before the browser's first frame; never flash the complete message and
  // erase it. Appended server chunks preserve every already-revealed word.
  if(state.end===0)append(entry,entry.ends[0]??message.length);
  const doc=node.ownerDocument;
  let shared=documents.get(doc);
  if(!shared)documents.set(doc,shared=createStreamDocument(doc));
  return shared.add(entry);
}
