import { ACCENT, SURFACE, InkIllustration, InkObject } from './InkIllustration.jsx';

/** Invented soft starfish agents loosely echo Otto without reusing his geometry or color. */
function Agent({ name, x, y, scale = 1, round = false, gaze = 0 }) {
  return <g data-agent-stand-in="starfish" transform={`translate(${x} ${y}) scale(${scale})`}>
    <InkObject name={name} outline={round
      ? 'M26-3C33-3 32 10 37 14 42 18 53 12 57 18 60 24 46 30 44 36 42 42 51 54 45 57 39 61 31 49 26 49 20 49 11 61 5 57-1 53 10 41 9 35 8 29-5 24-2 18 1 12 13 18 18 14 23 10 19-3 26-3Z'
      : 'M26-5C32-5 32 10 36 14 41 18 55 10 58 17 61 23 45 30 44 35 43 41 52 54 46 58 40 62 31 49 26 49 20 49 10 62 4 57-2 52 10 41 9 35 8 29-7 23-3 17 1 11 13 18 18 14 22 10 20-5 26-5Z'}>
      <path d={`M${18 + gaze / 2} 23v5m16-5v5`} strokeWidth="calc(var(--illustration-stroke-width, 2.0) * 2px)" />
      <path d={`M${21 + gaze / 2} 37q5 7 11 0`} />
    </InkObject>
  </g>;
}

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

export function TeamFromBrief(props) {
  return <InkIllustration backdrop scene="team-from-brief" title="One brief brings an agent team to the workbench" description="Three soft starfish agents gather around a compact three-quarter briefing bench. One upright blue engineering brief rests on the rear of the worktop; a small shared code plan lies in front. The same physical perspective as Idea Factory makes their common assignment clear." {...props}>
    <IsoBlock name="briefing-bench" x={110} y={260} width={130} depth={84} height={13} supportHeight={33}>
      <path d="m143 261 31-16 49 11-31 16Z" />
      <path d="m161 259 12 3m9-8 12 3" />
    </IsoBlock>
    <InkObject name="engineering-brief" outline="M174 129 280 152v95l-106-23Z" fill={ACCENT} stroke="none">
      <path d="m190 158 72 16m-72 3 54 12m-53 8-7 5 7 8m49-3 7 8-7 5m-22-29-6 25" />
    </InkObject>
    <Agent name="brief-code-agent" x={55} y={252} scale={.85} gaze={5} />
    <Agent name="brief-test-agent" x={310} y={228} scale={.8} gaze={-5} round />
    <Agent name="brief-review-agent" x={172} y={303} scale={.85} />
  </InkIllustration>;
}

export function ParallelBuild(props) {
  return <InkIllustration backdrop scene="parallel-build" title="Two workshop bays build one software module" description="A compact three-quarter workshop has two open code bays, each staffed by a soft starfish agent. Their parallel work leaves the side door as one finished code module on a short conveyor." {...props}>
    <g data-scene-composition="" transform="translate(-34 -45.6) scale(1.12)">
    <IsoBlock name="parallel-workshop" x={111} y={204} width={132} depth={76} height={87} frontAccent>
      <path d="m126 225 43 9v46l-43-9Zm60 13 43 9v46l-43-9Z" fill={SURFACE} stroke="none" />
      <path d="m263 304v-36q0-8 7-12l13-7q7-4 7 4v36Z" fill="currentColor" stroke="none" />
      <Agent name="parallel-left-agent" x={127} y={243} scale={.65} round />
      <Agent name="parallel-right-agent" x={187} y={256} scale={.65} />
    </IsoBlock>
    <IsoBlock name="parallel-output-belt" x={270} y={288.64} width={35} depth={61} height={7} supportHeight={25} />
    <IsoBlock name="shared-code-module" x={300} y={241} width={27} depth={22} height={29} frontAccent>
      <path d="m307 254-4 4 4 5m11-7 4 5-4 3" />
    </IsoBlock>
    </g>
  </InkIllustration>;
}

export function BugHunt(props) {
  return <InkIllustration backdrop scene="bug-hunt" title="A small inspection station finds the software bug" description="A three-quarter code-inspection machine supports one oversized magnifying lens revealing a blue bug. Two starfish agents share the discovery from opposite sides of the station; a single code panel establishes software work." {...props}>
    <IsoBlock name="inspection-station" x={125} y={228} width={116} depth={66} height={72}>
      <path d="m142 253 80 17v37l-80-17Z" fill={ACCENT} stroke="none" />
      <path d="m157 267-8 6 8 10m47-6 8 10-8 6m-23-24-7 22" />
    </IsoBlock>
    <InkObject name="lens-mount" outline="m218 188 13-5 25 46-13 7Z" fill="currentColor" stroke="none" />
    <InkObject name="debug-lens" outline="M207 100a48 48 0 1 1 0 96 48 48 0 0 1 0-96Z">
      <circle cx="207" cy="148" r="39" />
      <path d="m195 127-8-8m30 8 8-8m-32 20-12-4m12 17-12 4m14 8-8 10m35-35 12-4m-12 17 12 4m-14 8 8 10" />
      <InkObject name="found-bug" outline="M206 124q17-1 17 24 0 25-16 25-17 0-17-25 0-23 16-24Z" fill={ACCENT} stroke="none">
        <path d="M206 125v47" />
      </InkObject>
    </InkObject>
    <Agent name="bug-investigator" x={54} y={266} scale={.9} gaze={6} round />
    <Agent name="bug-fix-agent" x={292} y={272} scale={.9} gaze={-6} />
  </InkIllustration>;
}

export function TestBench(props) {
  return <InkIllustration backdrop scene="test-bench" title="A workshop press verifies the code patch" description="Two starfish agents operate a compact three-quarter test bench. A large connected press meets one code plate on the solid worktop, with a single checked blue result beside it. The press and bench share the factory's physical perspective." {...props}>
    <IsoBlock name="tested-code-card" x={105} y={260} width={150} depth={83} height={15} supportHeight={42}>
      <path d="M204 234 236 216 292 228.3 260 246.3Z" />
      <path d="m226 233-4 3 6 1m13 0 6 2-4 2" />
      <path d="m211 264 35-18 35 8-35 18Z" fill={ACCENT} stroke="none" />
      <path d="m226 262 12 6 21-19" />
    </IsoBlock>
    <IsoBlock name="press-upright" x={179} y={142} width={15} depth={20} height={98} />
    <IsoBlock name="press-head" x={175} y={137} width={91} depth={25} height={17} frontAccent />
    <InkObject name="test-stamp" outline="M232 166l13 3v58l17 4v9l-45-10v-9l15 3Z">
      <path d="m217 221 45 10m-30-7 13 3" />
    </InkObject>
    <path d="M279 155v44l14 7" />
    <InkObject name="press-control" outline="M288 200q9-4 12 4t-5 10q-8 0-8-7Z" fill="currentColor" stroke="none" />
    <Agent name="test-code-agent" x={50} y={259} scale={.85} round />
    <Agent name="test-check-agent" x={297} y={188} scale={.85} />
  </InkIllustration>;
}

export function PatchReview(props) {
  return <InkIllustration backdrop scene="patch-review" title="The team reviews a patch at one shared workbench" description="Two starfish agents work from opposite edges of a compact three-quarter review table. One large two-line software diff lies on the tabletop, with a simple checked blue comment above it. Their own arm tips meet the table without extra hands or limb extensions." {...props}>
    <IsoBlock name="review-table" x={110} y={253} width={143} depth={75} height={14} supportHeight={38} />
    <InkObject name="review-diff" outline="m142 249 60-31 78 17-60 32Z">
      <path d="m171 242 9 2m-5-6 1 8m21-12 42 9m-57 12 9 2m13-6 39 9" />
    </InkObject>
    <InkObject name="review-comment" outline="M169 113h113q10 0 10 10v55q0 10-10 10h-37l-23 20 4-20h-57q-10 0-10-10v-55q0-10 10-10Z" fill={ACCENT} stroke="none">
      <path d="m194 151 17 17 34-35" />
    </InkObject>
    <Agent name="patch-author-agent" x={62} y={252} scale={.9} gaze={5} round />
    <Agent name="patch-review-agent" x={307} y={240} scale={.9} gaze={-5} />
  </InkIllustration>;
}

export function MergeTogether(props) {
  return <InkIllustration backdrop scene="merge-together" title="Two code inputs become one integrated result" description="A compact three-quarter merge factory accepts two code cards through separate roof slots. One finished code module leaves its side doorway on a short conveyor. Two starfish agents contribute to the same machine, making two inputs and one result visible." {...props}>
    <g data-scene-composition="" transform="translate(-21 -25.1) scale(1.07)">
    <IsoBlock name="merge-workshop" x={115} y={223} width={125} depth={79} height={79} frontAccent>
      <path d="m132 252 26 6v18l-26-6Zm44 10 26 6v18l-26-6Z" fill={SURFACE} stroke="none" />
      <path d="m259 315v-34q0-10 9-15l13-7q8-4 8 5v34Z" fill="currentColor" stroke="none" />
    </IsoBlock>
    <InkObject name="merge-input-one" outline="m151 204 26-14 34 8-26 14Z" fill="currentColor" stroke="none" />
    <InkObject name="merge-branch-one" outline="m158 158 30 7v39l-30-7Z">
      <path d="m167 173-5 4 5 6m13-7 5 6-5 3" />
    </InkObject>
    <InkObject name="merge-input-two" outline="m210 217 26-14 34 8-26 14Z" fill="currentColor" stroke="none" />
    <InkObject name="merge-branch-two" outline="m217 171 30 7v39l-30-7Z">
      <path d="m226 186-5 4 5 6m13-7 5 6-5 3" />
    </InkObject>
    <IsoBlock name="merge-output-belt" x={266} y={299.98} width={40} depth={63} height={7} supportHeight={25} />
    <IsoBlock name="merged-code-file" x={302} y={253} width={29} depth={22} height={29}>
      <path d="m307 265 6 7 11-10" />
    </IsoBlock>
    <Agent name="merge-left-agent" x={51} y={243} scale={.8} round />
    <Agent name="merge-right-agent" x={153} y={313} scale={.8} />
    </g>
  </InkIllustration>;
}

export function ReleaseCrew(props) {
  return <InkIllustration backdrop scene="release-crew" title="An agent team launches its software fix" description="Two soft starfish agents prepare a software rocket on one compact three-quarter launch platform. The original blue rocket and its code window stay intact; the solid raised platform, attached supports, and agents at opposite edges turn the launch into a physical shared workspace." {...props}>
    <IsoBlock name="launch-platform" x={112} y={282} width={125} depth={80} height={18} supportHeight={27}>
      <path d="m132 294 25 5m22-1 13 3" />
    </IsoBlock>
    <path d="M174 221q-34 11-39 60l38-21m54-39q34 11 39 60l-38-21" fill="currentColor" stroke="none" />
    <InkObject name="team-rocket" outline="M200 72q-44 48-39 124l10 73h59l10-73q4-76-40-124Z" fill={ACCENT} stroke="none">
      <path d="M171 115q29 18 58 0m-61 135h65" />
      <circle cx="200" cy="171" r="29" fill={SURFACE} />
      <path d="m190 158-11 13 11 13m20-26 11 13-11 13" />
    </InkObject>
    <Agent name="release-code-agent" x={62} y={291} scale={.9} round />
    <Agent name="release-deploy-agent" x={309} y={260} scale={.9} />
  </InkIllustration>;
}

export { Agent as StarfishAgent };
