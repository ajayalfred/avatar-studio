import { ACCENT, SURFACE, InkIllustration, InkObject } from './InkIllustration.jsx';

/** One physical projection: shallow front edge, steeper return, upright walls. */
function IsoBlock({ name, x, y, width, depth, height, frontAccent = false, supportHeight = 0, children }) {
  const point = (u, v, z = 0) => `${x + u + .9 * v} ${y + .22 * u - .5 * v + z}`;
  const front = `M${point(0, 0)}L${point(width, 0)}L${point(width, 0, height)}L${point(0, 0, height)}Z`;
  const outline = `M${point(0, 0)}L${point(0, depth)}L${point(width, depth)}L${point(width, depth, height)}L${point(width, 0, height)}L${point(0, 0, height)}Z`;
  const supports = [[8, 0], [width - 8, 0], [width, depth - 8]];
  return <g>
    {supportHeight > 0 && <path d={supports.map(([u, v]) => `M${point(u, v, height)}v${supportHeight}`).join('')} />}
    <InkObject name={name} outline={outline}>
      {frontAccent && <path d={front} fill={ACCENT} stroke="none" />}
      <path d={`M${point(0, 0)}L${point(width, 0)}L${point(width, depth)}M${point(width, 0)}L${point(width, 0, height)}`} />
      {children}
    </InkObject>
  </g>;
}

export function ReleaseCrew(props) {
  return <InkIllustration backdrop scene="release-crew" title="An agent team launches its software fix" description="A software rocket stands ready on one compact three-quarter launch platform. The original rocket and its code window stay intact; the solid raised platform, attached supports, retain a clear physical launch setting." {...props}>
    <IsoBlock name="launch-platform" x={112} y={282} width={125} depth={80} height={18} supportHeight={27}>
      <path d="m132 294 25 5m22-1 13 3" />
    </IsoBlock>
    <path d="M174 221q-34 11-39 60l38-21m54-39q34 11 39 60l-38-21" fill="currentColor" stroke="none" />
    <InkObject name="team-rocket" outline="M200 72q-44 48-39 124l10 73h59l10-73q4-76-40-124Z" fill={SURFACE}>
      <path d="M200 72q-20 22-29 43 29 18 58 0-9-21-29-43Z" fill={ACCENT} stroke="none" />
      <path d="M171 115q29 18 58 0m-61 135h65" />
      <circle cx="200" cy="171" r="29" fill={SURFACE} />
      <path d="m190 158-11 13 11 13m20-26 11 13-11 13" />
    </InkObject>
  </InkIllustration>;
}
