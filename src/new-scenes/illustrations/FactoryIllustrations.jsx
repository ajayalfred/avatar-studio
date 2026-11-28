import { ACCENT, SURFACE, InkIllustration, InkObject } from './InkIllustration.jsx';

/** Small opaque agent bodies; activity is established by their hands and shared engineering artifact. */
function Agent({ name, x, y, scale = 1, round = false, gaze = 0 }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M26 0V-10m-4 0h8M11 56l-5 9m34-9 6 9" />
    <InkObject name={name} outline={round ? 'M25 0c35-2 40 49 7 55C-2 62-12 7 25 0Z' : 'M8 0h35q10 0 10 10v34q0 12-12 12H8Q-3 56-3 44V11Q-3 0 8 0Z'}>
      <path d="M6 39q21 7 39 0v10H6Z" fill="currentColor" stroke="none" />
      <path d={`M${14 + gaze} 16v8m19-8v8`} />
    </InkObject>
  </g>;
}

export function TeamFromBrief(props) {
  return <InkIllustration scene="team-from-brief" title="One brief becomes a specialist agent team" description="One large accent engineering brief branches to three agent specialists: code, tests, and review. A single shared assignment explains why the team is being created." {...props}>
    <path d="M183 188h39m0 0V99h56m-56 89h72m-72 0v99h56" />
    <InkObject name="engineering-brief" outline="m65 101 122 10-13 175-122-10Z" fill={ACCENT} stroke="none">
      <path d="m84 133 79 7m-81 12 61 6m-65 23 12 1 1 12-12-1m22-8 54 5m-80 30 12 1 1 12-12-1m22-8 53 5m-78 30 61 5" />
    </InkObject>
    <Agent name="brief-code-agent" x={278} y={70} />
    <Agent name="brief-test-agent" x={294} y={160} round />
    <Agent name="brief-review-agent" x={278} y={258} />
    <path d="m277 141-9 8 9 8m40-16 9 8-9 8m-18-19-6 22m4 70 12 12 22-25m-51 106q21-19 42 0-21 19-42 0Z" />
    <circle cx="301" cy="323" r="5" fill="currentColor" stroke="none" />
  </InkIllustration>;
}

export function ParallelBuild(props) {
  return <InkIllustration scene="parallel-build" title="Two agents build one piece of software" description="Two large ink code brackets frame one new accent code module. Two agents support opposite sides of that shared construction; there is no secondary screen or miniature panel." {...props}>
    <InkObject name="left-code-bracket" outline="m155 112 15 15-58 69 52 66-17 13-64-80Z" fill="currentColor" stroke="none" />
    <InkObject name="right-code-bracket" outline="m245 112-15 15 58 69-52 66 17 13 64-80Z" fill="currentColor" stroke="none" />
    <InkObject name="shared-code-module" outline="m170 159 60-8 9 82-60 8Z" fill={ACCENT} stroke="none">
      <path d="m207 171-15 52m-4-41-8 10 10 9m29-24 9 8-7 11" />
    </InkObject>
    <path d="m115 269 26-14 10 9-30 18Zm171 0-26-14-10 9 30 18Z" fill={SURFACE} />
    <Agent name="parallel-left-agent" x={61} y={258} scale={1.1} round />
    <Agent name="parallel-right-agent" x={283} y={258} scale={1.1} />
    <path d="m61 343 61 1m158-1 60-1" />
  </InkIllustration>;
}

export function BugHunt(props) {
  return <InkIllustration scene="bug-hunt" title="A team locates the software bug" description="An oversized inspection lens reveals one accent bug. One agent holds its broad handle while a second looks toward the same discovery, with a small code mark establishing software debugging." {...props}>
    <InkObject name="debug-lens" outline="M187 83a76 76 0 1 1 0 152 76 76 0 0 1 0-152Z">
      <circle cx="187" cy="159" r="65" />
      <path d="m168 131-10-13m43 13 11-13m-48 34-15-5m15 23-17 6m17 10-10 12m56-46 16-5m-16 23 17 6m-18 10 10 12" />
      <InkObject name="found-bug" outline="M185 124q26 0 25 35-1 37-23 37-25 0-25-37 0-34 23-35Z" fill={ACCENT} stroke="none">
        <path d="M186 125v69m-16-54h32" />
      </InkObject>
    </InkObject>
    <InkObject name="lens-handle" outline="m137 211 18 15-52 65-19-16Z" fill="currentColor" stroke="none" />
    <Agent name="bug-investigator" x={58} y={268} scale={1.1} gaze={6} />
    <Agent name="bug-fix-agent" x={291} y={253} scale={1.05} gaze={-6} round />
    <InkObject name="lens-grip" outline="m96 268 13-10q8-3 10 4l-6 12-12 8-10-6Z" />
    <path d="m276 209-11 11 11 10m35-23 11 11-11 10m-16-23-6 24" />
  </InkIllustration>;
}

export function TestBench(props) {
  return <InkIllustration scene="test-bench" title="The agent team proves its patch passes" description="One agent presents a broad code card while another operates an oversized test stamp. A single clear checked imprint on the card carries the accent; there are no rows of tiny test panels." {...props}>
    <InkObject name="tested-code-card" outline="m71 246 164-37 96 63-164 37Z">
      <path d="m108 247 14-9 17 10m27-14 14-10 17 10m-56 32 32-8" />
      <path d="m197 252 48-11 32 21-49 12Z" fill={ACCENT} stroke="none" />
      <path d="m215 257 12 7 26-17" />
    </InkObject>
    <InkObject name="stamp-operating-arm" outline="M289 207 281 217 253 201 209 184 214 174 259 192Z" />
    <InkObject name="test-stamp" outline="M180 145q-9-42 22-43 31 1 23 43l-8 12v32l26 11v15h-84v-15l27-11v-32Z">
      <path d="M180 145q23 9 45 0m-39 44 31 0m-58 13h84" />
      <path d="M179 113q23-13 46 0v23q-23 8-46 0Z" fill="currentColor" stroke="none" />
    </InkObject>
    <path d="m109 263-16-7-9 10 21 9Z" fill={SURFACE} />
    <Agent name="test-code-agent" x={45} y={249} scale={1.05} round />
    <Agent name="test-check-agent" x={286} y={186} scale={1.05} />
    <path d="m64 335 37 1m190-9 29-1" />
  </InkIllustration>;
}

export function PatchReview(props) {
  return <InkIllustration scene="patch-review" title="Two agents agree on a reviewed patch" description="Two agents face each other across one wide software diff. A single large accent review bubble with an ink check communicates their shared verdict; the patch shows only two essential changed lines." {...props}>
    <InkObject name="review-comment" outline="M151 88h148q12 0 12 12v70q0 12-12 12h-78l-30 23 5-23h-45q-12 0-12-12v-70q0-12 12-12Z" fill={ACCENT} stroke="none">
      <path d="m191 130 20 20 40-44" />
    </InkObject>
    <InkObject name="review-diff" outline="m114 234 156-17 8 75-156 17Z">
      <path d="m138 247 1 13m-7-5 13-1m15-1 82-9m-105 38 13-1m14-1 65-7" />
    </InkObject>
    <path d="m97 263 18-9 10 7-7 11-21 3Zm194-3-14-6-8 8 10 10 17-1Z" fill={SURFACE} />
    <Agent name="patch-author-agent" x={49} y={235} scale={1.05} gaze={5} round />
    <Agent name="patch-review-agent" x={291} y={233} scale={1.05} gaze={-5} />
    <path d="m61 334 35 2m195-1 40-1" />
  </InkIllustration>;
}

export function MergeTogether(props) {
  return <InkIllustration scene="merge-together" title="Two agent branches merge into one solution" description="Two agents feed a clean branching route into one shared accent code file. The converging lines and a single merged result carry the idea without puzzle pieces, extra diagrams, or a laptop." {...props}>
    <path d="M106 168v37q0 27 89 27m111-64v37q0 27-111 27m0 0v31" />
    <Agent name="merge-left-agent" x={77} y={105} scale={1.1} />
    <Agent name="merge-right-agent" x={277} y={105} scale={1.1} round />
    <circle cx="195" cy="232" r="7" fill={SURFACE} />
    <InkObject name="merged-code-file" outline="M150 260h93v90h-93Z" fill={ACCENT} stroke="none">
      <path d="m170 280-10 13 10 11m51-24 10 13-10 11m-21-26-9 30m-19 24h49" />
    </InkObject>
  </InkIllustration>;
}

export function ReleaseCrew(props) {
  return <InkIllustration scene="release-crew" title="An agent team launches its software fix" description="Two agents steady opposite fins of one large software rocket. Code brackets identify the shared engineering result, and the launch-ready body carries the accent without extra screens, papers, or controls." {...props}>
    <path d="M59 350h64m151 0h68" />
    <path d="m119 279 32-19 8 12-30 19Zm166 0-32-19-8 12 30 19Z" fill={SURFACE} />
    <path d="M174 221q-34 11-39 60l38-21m54-39q34 11 39 60l-38-21" fill="currentColor" stroke="none" />
    <InkObject name="team-rocket" outline="M200 72q-44 48-39 124l10 73h59l10-73q4-76-40-124Z" fill={ACCENT} stroke="none">
      <path d="M171 115q29 18 58 0m-61 135h65" />
      <circle cx="200" cy="171" r="29" fill={SURFACE} />
      <path d="m190 158-11 13 11 13m20-26 11 13-11 13" />
    </InkObject>
    <Agent name="release-code-agent" x={64} y={269} scale={1.1} round />
    <Agent name="release-deploy-agent" x={280} y={269} scale={1.1} />
  </InkIllustration>;
}
