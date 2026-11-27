import { ACCENT, SURFACE, InkIllustration, InkObject } from './InkIllustration.jsx';
import { TRAY } from './tray-geometry.js';

/** Deliberately empty: a broad open tray and a single drifting paper plane. */
export function EmptyInbox(props) {
  return (
    <InkIllustration
      scene="empty-inbox"
      title="An empty inbox"
      description="A clearly empty open tray has a continuous thick rim, two visible inner walls, and a recessed floor. A paper plane drifts away above it. There are no messages waiting."
      {...props}
    >
      <g data-part="departing-plane">
        <path d="m226 105 91-27-34 70-18-25Z" fill={ACCENT} stroke="none" />
        <path d="m265 123-2 26 20-1Z" fill={SURFACE} />
        <path d="m265 123 52-45" />
        <path d="M239 148c-42-22-82-4-72 18 8 18 34 7 26-7-13-22-78 1-74 33" stroke="currentColor" strokeDasharray="5 8" />
      </g>
      <InkObject name="tray-interior" outline={TRAY.opening}>
        <path d={TRAY.floor} fill={SURFACE} stroke="none" />
        <path d={TRAY.backWall} fill={SURFACE} />
        <path d={TRAY.leftWall} fill={SURFACE} />
      </InkObject>
      <InkObject name="tray-side" outline={TRAY.rightSide} fill={ACCENT} />
      <InkObject name="tray-front" outline={TRAY.front}>
        <path d="m146 279 33 7q5 1 5 6t-5 4l-33-8q-5-1-5-5t5-4Z" fill="currentColor" stroke="none" />
      </InkObject>
      <path data-part="continuous-rim" d={TRAY.rim} fill={SURFACE} fillRule="evenodd" />
      <g data-part="quiet-space">
        <path d="m62 207-9-5m23-8-2-12m-3 141-27-6m234 14 38 8" />
        <path d="M334 182v12m-6-6h12" stroke="currentColor" />
      </g>
    </InkIllustration>
  );
}
