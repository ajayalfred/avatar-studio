import { createFlatAvatarController } from './runtime/controller.js';
const internalActivity = value => value === 'planning' ? 'building' : value;
const publicActivity = value => value === 'building' ? 'planning' : value;
export function createSession(root, { environment, group, onExpressionChange, onActivityChange, onMotionComplete }) {
  let ownActive = false, groupActive = true, destroyed = false;
  const engine = createFlatAvatarController(root, {
    environment,
    nextInitialFace: group ? choices => group.nextInitialFace(choices) : undefined,
    nextRandomChoice: group ? choices => group.nextRandomChoice(choices) : undefined,
    onExpressionChange(value) { onExpressionChange?.(value); group?.expressionChanged(value); },
    onActivityChange(value) { value = publicActivity(value); onActivityChange?.(value); group?.activityChanged(value); },
    onMotionComplete(name) { onMotionComplete?.(name); group?.motionCompleted(session, name); },
  });
  const updateActive = () => { if (ownActive && groupActive) engine.activate(); else engine.deactivate(); };
  const session = {
    environment,
    play: name => engine.play(name),
    express: name => engine.setExpression(name),
    setExpression: name => engine.setExpression(name),
    setActivity: name => engine.ensureActivity(internalActivity(name)),
    setActive(value) { if (ownActive === value) return; ownActive = value; updateActive(); },
    setGroupActive(value) { if (groupActive === value) return; groupActive = value; updateActive(); },
    destroy() { if (destroyed) return; destroyed = true; engine.destroy(); },
  };
  return session;
}
