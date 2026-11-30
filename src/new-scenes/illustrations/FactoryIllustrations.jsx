import { ACCENT, SURFACE, InkIllustration, InkObject } from './InkIllustration.jsx';

function RocketArm({ side }) {
  const mirror = side === 'right';
  return <g transform={mirror ? 'translate(400 0) scale(-1 1)' : undefined} data-rocket-arm={side}>
    <InkObject name={`robot-${side}-base`} outline="M116 268a10 4 0 0 1 20 0v8a10 4 0 0 1-20 0Z"><ellipse cx="126" cy="268" rx="10" ry="4" /></InkObject>
    <g data-robot-link="lower"><InkObject name={`robot-${side}-lower`} outline="M121 272 95 210l10-4 26 62Z" /></g>
    <g data-robot-link="upper"><InkObject name={`robot-${side}-upper`} outline="M100 202 151 197l1 12-51 5Z" /></g>
    <circle cx="126" cy="270" r="6" fill={SURFACE} />
    <g data-robot-joint="elbow"><circle cx="100" cy="208" r="7" fill={SURFACE} /><circle cx="100" cy="208" r="2" fill="currentColor" stroke="none" /></g>
    <g data-robot-gripper=""><circle cx="151" cy="203" r="5" fill={SURFACE} /><path d="m154 200 5-3 5 4m-10 5 5 7 4-4" /></g>
  </g>;
}

export function ReleaseCrew(props) {
  return <InkIllustration backdrop backdropFrameScale={.92 / 1.15} scene="release-crew" title="Robotic arms assemble and launch a software rocket" description="Two articulated robotic arms fit the parts of a software rocket on one low circular launch pad. Its accent nose, code window and paired fins form a complete rocket ready to launch with a small flame plume." {...props}>
    <g data-rocket-launch-pad="">
      <InkObject name="launch-platform" outline="M95 274a105 27 0 0 1 210 0v7a105 27 0 0 1-210 0Z">
        <ellipse cx="200" cy="274" rx="105" ry="27" />
      </InkObject>
    </g>
    <g data-rocket-assembly="">
    <g data-rocket-flame="" visibility="hidden">
      <InkObject name="rocket-flame" outline="M181 269q-3 23 10 43l9-12 10 17q15-25 10-48Z" fill={ACCENT}>
        <path d="M193 273q-6 14 7 26 11-12 7-26Z" fill={SURFACE} stroke="none" />
      </InkObject>
    </g>
    <g data-rocket-piece="fin-left"><InkObject name="rocket-fin-left" outline="M174 221q-34 11-39 60l38-21Z" fill="currentColor" stroke="none" /></g>
    <g data-rocket-piece="fin-right"><InkObject name="rocket-fin-right" outline="M227 221q34 11 39 60l-38-21Z" fill="currentColor" stroke="none" /></g>
    <g data-rocket-piece="body">
    <InkObject name="team-rocket" outline="M171 115q-14 35-10 81l10 73h59l10-73q3-46-11-81-29 18-58 0Z" fill={SURFACE}>
      <path d="M168 250h65" />
      <circle cx="200" cy="171" r="29" fill={SURFACE} />
      <path data-rocket-payload="" d="m190 158-11 13 11 13m20-26 11 13-11 13" />
    </InkObject>
    </g>
    <g data-rocket-piece="nose"><InkObject name="rocket-nose" outline="M200 72q-20 22-29 43 29 18 58 0-9-21-29-43Z" fill={ACCENT} /></g>
    </g>
    <RocketArm side="left" />
    <RocketArm side="right" />
  </InkIllustration>;
}
