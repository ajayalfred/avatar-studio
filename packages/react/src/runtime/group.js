export const faceChoices = ['look','happy','curious','focused','thinking','wink','aha','listening','reassure'];
function shuffled(items) {
  const bag = [...items];
  for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
  return bag;
}
export function createGroup({ active = true, onExpressionChange = () => {}, onActivityChange = () => {}, onMotionComplete = () => {} } = {}) {
  const members = new Set();
  let initialBag = [], randomBag = [], mode = 'auto', expression = null, activity = null;
  let generation = 0, completions = new Set();
  function dispatch(fn) {
    const first = members.values().next().value;
    const run = () => [...members].forEach(fn);
    if (first) first.environment.batch(run); else run();
  }
  const group = {
    nextInitialFace(choices) { if (!initialBag.length) initialBag = shuffled(choices); return initialBag.pop(); },
    nextRandomChoice(choices) { if (!randomBag.length) randomBag = shuffled(choices); return randomBag.pop(); },
    register(member) {
      members.add(member);
      member.groupGeneration = generation;
      if (mode !== 'auto') member.setExpression(expression || 'neutral');
      if (activity) member.setActivity(activity);
      member.setGroupActive(active);
      return () => { members.delete(member); completions.delete(member); };
    },
    expressionChanged(value) {
      if (mode === 'auto' || expression === value) return;
      expression = value; onExpressionChange(value);
    },
    activityChanged(value) {
      // Individual prop requests do not become group commands. Only clear an
      // existing shared selection when one of its members interrupts it.
      if (activity === null || activity === value) return;
      activity = null; onActivityChange(null);
    },
    motionCompleted(member, name) {
      if (member.groupGeneration !== generation || !completions.delete(member)) return;
      if (!completions.size) onMotionComplete(name);
    },
    play(name) {
      generation++; completions = new Set(members); randomBag = [];
      if (name === 'look') { mode = 'manual'; expression = 'look'; onExpressionChange('look'); }
      dispatch(member => { member.groupGeneration = generation; member.play(name); });
    },
    express(name) { group.setExpression(name); },
    setExpression(name) {
      mode = name === 'auto' ? 'auto' : 'manual';
      expression = name === 'auto' || name === 'neutral' ? null : name;
      onExpressionChange(expression);
      dispatch(member => member.setExpression(name));
    },
    setActivity(name) {
      // Unlike a button toggle, a public setter is idempotent.
      if (activity === name) return;
      activity = name; onActivityChange(name);
      dispatch(member => member.setActivity(name));
    },
    setActive(value) { if (active === value) return; active = value; dispatch(member => member.setGroupActive(active)); },
    get size() { return members.size; },
  };
  return group;
}
