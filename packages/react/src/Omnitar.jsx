import { createContext, forwardRef, memo, useContext, useEffect, useId, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { acquireEnvironment } from './runtime/environment.js';
import { createGroup } from './runtime/group.js';
import { createSession } from './session.js';
import { namespaceSvg } from './markup.js';
const GroupContext = createContext(null);
const Artwork = memo(function Artwork({ markup }) {
  return <span className="omnitar-artwork" dangerouslySetInnerHTML={{ __html: markup }} />;
});
export const Omnitar = forwardRef(function Omnitar({
  avatar, size = 96, material = 'flat', theme = 'light', expression = 'auto', activity = null, costume = null, eyes = 'dark',
  active = true, className = '', style, decorative = false, 'aria-label': label,
  onExpressionChange, onActivityChange, onMotionComplete,
}, ref) {
  const root = useRef(null), instance = useRef(null), callbacks = useRef(null), requests = useRef(null);
  callbacks.current = { onExpressionChange, onActivityChange, onMotionComplete };
  const group = useContext(GroupContext), id = useId();
  const markup = useMemo(() => namespaceSvg(avatar.svg, `omnitar-${id.replace(/[^a-zA-Z0-9_-]/g, '_')}`)
    .replace(/<svg\b([^>]*)>/, (_, attrs) => `<svg${attrs.replace(/\s(?:role|aria-labelledby)="[^"]*"/g, '')} aria-hidden="true" focusable="false">`), [avatar.svg, id]);
  useImperativeHandle(ref, () => ({
    play: name => instance.current?.play(name),
    express: name => instance.current?.express(name),
    setExpression: name => instance.current?.setExpression(name),
    setActivity: name => instance.current?.setActivity(name),
  }), []);
  useEffect(() => {
    const lease = acquireEnvironment(root.current.ownerDocument);
    const session = createSession(root.current, { environment: lease.environment, group,
      onExpressionChange: value => callbacks.current.onExpressionChange?.(value),
      onActivityChange: value => callbacks.current.onActivityChange?.(value),
      onMotionComplete: value => callbacks.current.onMotionComplete?.(value),
    });
    instance.current = session;
    session.setExpression(expression);
    session.setActivity(activity);
    requests.current = { expression, activity, active };
    const unregister = group?.register(session);
    session.setActive(active);
    return () => { unregister?.(); instance.current = null; session.destroy(); lease.release(); };
  }, [avatar.svg, group]);
  // Requests run only when the value changes; size/theme/material never restart playback.
  useEffect(() => { if (requests.current.expression !== expression) { requests.current.expression = expression; instance.current?.setExpression(expression); } }, [expression, avatar.svg, group]);
  useEffect(() => { if (requests.current.activity !== activity) { requests.current.activity = activity; instance.current?.setActivity(activity); } }, [activity, avatar.svg, group]);
  useEffect(() => { instance.current?.setActive(active); }, [active, avatar.svg, group]);
  return <span ref={root} className={`omnitar ${className}`.trim()} data-texture={material} data-theme={theme} data-costume={costume || undefined} data-eyes={eyes}
    role={decorative ? undefined : 'img'} aria-label={decorative ? undefined : label || `${avatar.name} avatar`} aria-hidden={decorative || undefined}
    style={{ width: size, height: size, '--felt-detail': size < 64 ? '.55' : size < 96 ? '.8' : '1', ...style }}>
    <Artwork markup={markup} />
  </span>;
});
export const OmnitarGroup = forwardRef(function OmnitarGroup({ children, active = true, onExpressionChange, onActivityChange, onMotionComplete }, ref) {
  const callbacks = useRef(null);
  callbacks.current = { onExpressionChange, onActivityChange, onMotionComplete };
  const [group] = useState(() => createGroup({ active,
    onExpressionChange: value => callbacks.current.onExpressionChange?.(value),
    onActivityChange: value => callbacks.current.onActivityChange?.(value),
    onMotionComplete: value => callbacks.current.onMotionComplete?.(value),
  }));
  useImperativeHandle(ref, () => group, [group]);
  useEffect(() => { group.setActive(active); }, [group, active]);
  return <GroupContext.Provider value={group}>{children}</GroupContext.Provider>;
});
