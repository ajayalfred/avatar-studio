import { ACCENT, SURFACE, InkIllustration, InkObject, strokeWeight } from './InkIllustration.jsx';

/** One paused step interrupts a connected route; the final step remains waiting. */
export function PausedWorkflow(props) {
  return (
    <InkIllustration
      scene="paused-workflow"
      title="A paused workflow"
      description="A completed step connects to a large accent-colored pause card. The route continues to an unfinished step, with a resting hourglass beside it."
      {...props}
    >
      <g data-part="connected-route">
        <path d="M111 157h38q18 0 18 21v13m58 41h48q20 0 20 22v14" />
        <path d="m160 182 7 9 7-9m112 77 7 9 7-9" />
        <circle cx="112" cy="157" r="4" fill="currentColor" stroke="none" />
      </g>
      <InkObject name="completed-step" outline="M57 111q-1-8 9-8l54 2q9 0 9 8l-2 67q0 8-8 8l-56-2q-9-1-8-9Z">
        <path d="m57 122 71 2" />
        <path d="m69 144 12 12 22-25" stroke="currentColor" strokeWidth={strokeWeight(3)} />
        <path d="m69 173 31 1" />
      </InkObject>
      <path d="m145 154-4-13m21 8 3-15m-38 28-13-5" />
      <InkObject name="pause-card" outline="m140 164 85-8q10-1 12 10l8 93q1 9-9 10l-86 8q-10 1-11-10l-8-92q-1-10 9-11Z" fill={ACCENT} stroke="none">
        <path d="m158 194 16-1 4 48-16 2Zm34-3 16-2 5 49-17 1Z" fill={SURFACE} stroke="none" />
      </InkObject>
      <InkObject name="waiting-step" outline="m264 269 60-1q9 0 10 8l1 53q1 8-8 9l-60 1q-9 0-9-8l-1-53q0-9 7-9Z">
        <path d="m260 285 74-1" />
        <circle cx="277" cy="310" r="6" />
        <path d="m294 307 25-1m-25 11 16-1" />
      </InkObject>
      <g data-part="resting-hourglass" transform="rotate(-9 98 289)">
        <path d="M76 257h44m-43 58h44" strokeWidth={strokeWeight(5)} />
        <InkObject name="hourglass" outline="M80 258h36c1 18-5 18-13 27 10 10 14 15 13 29H81c-2-14 2-19 12-29-9-9-14-9-13-27Z">
          <path d="m84 270 27 1-13 12Zm1 36 13-14 14 14Z" fill="currentColor" stroke="none" />
        </InkObject>
      </g>
      <path d="m65 333 62 1m19-35 15 2m26-2 36-1" />
    </InkIllustration>
  );
}
