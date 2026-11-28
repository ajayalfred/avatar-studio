import { ACCENT, SURFACE, InkIllustration, InkObject } from './InkIllustration.jsx';

export function GoalCompass(props) {
  return <InkIllustration backdrop scene="goal-compass" title="Choose a direction before starting" description="An oversized drafting compass opens over one tilted plan sheet. Its ink needle rests at a marked origin while the accent pencil leg points toward a clear goal, making direction the focus." {...props}>
    <InkObject name="compass-plan" outline="m71 230 128-64 137 34-124 77Z">
      <path d="m115 239 28-15m-1 26 49-27m35-3 48 12" />
      <circle cx="128" cy="237" r="9" />
      <path d="m259 198 15-34m-14 4 34 9-15 9-1 13-24-8Z" fill="currentColor" stroke="none" />
    </InkObject>
    <InkObject name="compass-needle" outline="m182 106 15 7-58 121-14 7 3-16Z" />
    <InkObject name="compass-pencil" outline="m197 111 15-5 60 110-2 17-14-13Z" fill={ACCENT} stroke="none">
      <path d="m252 214 20 2m-16 4 14 13" />
    </InkObject>
    <circle cx="196" cy="108" r="16" fill={SURFACE} />
    <circle cx="196" cy="108" r="5" fill="currentColor" stroke="none" />
    <path d="M196 92V72m-8 0h16" />
  </InkIllustration>;
}

export function ScopeLens(props) {
  return <InkIllustration backdrop scene="scope-lens" title="Bring the right scope into focus" description="A large inspection lens isolates one blue room within a broad floor plan. Only a few partitions remain outside the lens, keeping the selected scope distinct from the larger possibility space." {...props}>
    <InkObject name="scope-plan" outline="m66 155 218-31 29 175-218 31Z">
      <path d="m88 176 171-24 21 125-171 24Zm60-8 18 125m-68-59 171-24m-44-52 11 64" />
    </InkObject>
    <InkObject name="scope-handle" outline="m255 229 14-17 73 60-18 20Z" fill="currentColor" stroke="none" />
    <InkObject name="scope-lens" outline="M204 120a70 70 0 1 1 0 140 70 70 0 0 1 0-140Z">
      <circle cx="204" cy="190" r="59" />
      <path d="m163 163 57-8 8 60-57 8Z" fill={ACCENT} stroke="none" />
      <path d="m220 155 33-5 8 60-33 5m-3-31 32-5m-80-18 3 26 22-3" />
    </InkObject>
  </InkIllustration>;
}

export function TimeBlocks(props) {
  return <InkIllustration backdrop scene="time-blocks" title="Give each piece of work room on the calendar" description="Three generous blocks occupy distinct places on one angled weekly planning sheet. A single blue block marks protected focus time, while a small clock makes the time allocation recognizable." {...props}>
    <InkObject name="time-plan" outline="M56 238 172 131 353 171 237 278v15L56 253Z">
      <path d="M56 238 237 278 353 171m-116 107v15M91 244l103-94m-63 103 103-94m-63 103 103-94m-63 103 103-94" />
    </InkObject>
    <InkObject name="time-block-left" outline="m93 185 29-17 39 9v35l-29 17-39-9Z">
      <path d="m93 185 39 9 29-17m-29 17v35" />
    </InkObject>
    <InkObject name="focus-time" outline="m173 193 30-18 41 9v46l-30 18-41-9Z" fill={ACCENT} stroke="none">
      <path d="m173 193 41 9 30-18m-30 18v46" />
    </InkObject>
    <InkObject name="time-block-right" outline="m253 201 29-17 36 8v31l-29 17-36-8Z">
      <path d="m253 201 36 8 29-17m-29 17v31" />
    </InkObject>
    <circle cx="104" cy="112" r="29" fill={SURFACE} />
    <path d="M104 93v19l13 8m-13-39v5m27 26h-5m-22 27v-5m-27-22h5" />
  </InkIllustration>;
}

export function PriorityBalance(props) {
  return <InkIllustration backdrop scene="priority-balance" title="Make room for the work that matters" description="A broad balance beam weighs one substantial blue priority against a small stack of later tasks. The tilted beam and visibly attached trays make the tradeoff tangible rather than another task board." {...props}>
    <path d="m109 175-16 92m16-92 22 98m154-65-21 89m21-89 19 96" />
    <InkObject name="balance-pillar" outline="m187 163 23 5-8 144-23-5Z">
      <path d="m153 306 87 18 20 18-128-26Z" fill="currentColor" stroke="none" />
    </InkObject>
    <InkObject name="balance-beam" outline="m90 162 216 44-3 12-216-44Z" fill="currentColor" stroke="none" />
    <circle cx="200" cy="190" r="10" fill={SURFACE} />
    <InkObject name="priority-tray" outline="m66 263 76 15-15 13-52-10Z" />
    <InkObject name="later-tray" outline="m245 293 72 15-13 13-50-10Z" />
    <InkObject name="later-stack" outline="m82 208 49 9-9 65-49-10Z">
      <path d="m91 228 30 6m-32 10 30 6m-32 10 30 6" />
    </InkObject>
    <InkObject name="priority-weight" outline="m258 252 46 10-8 47-46-10Z" fill={ACCENT} stroke="none">
      <path d="m263 276 8 12 19-19" />
    </InkObject>
  </InkIllustration>;
}

export function PlanShelter(props) {
  return <InkIllustration backdrop scene="plan-shelter" title="Plan for the weather ahead" description="One generous blue umbrella shelters a folded engineering plan from a few falling rain strokes. The connected stem and curved handle make the protection clear, with no extra warning symbols." {...props}>
    <path d="m92 127-9 20m39-47-9 20m185 26-9 20m31 7-9 20M204 157v117q0 26-23 26-19 0-19-18" />
    <InkObject name="sheltered-plan" outline="m91 254 64-18 58 21 61-17 40 22-10 66-61-19-59 18-63-21-40 10Z">
      <path d="m155 236-11 70m69-49-10 70m71-87-10 69m-136-33 27-5m43 10 22 6" />
    </InkObject>
    <InkObject name="planning-umbrella" outline="M73 213q10-103 131-118 109 6 130 107-29-16-53 6-25-24-51 3-24-25-50 3-26-24-51 4-30-20-56-5Z" fill={ACCENT} stroke="none">
      <path d="M204 95q-54 30-75 123m75-123q22 33 26 116m-26-116q61 19 77 113" />
    </InkObject>
    <path d="M204 95v-15" />
  </InkIllustration>;
}

export function RoomToGrow(props) {
  return <InkIllustration backdrop scene="room-to-grow" title="Leave room for the plan to grow" description="A broad accordion plan unfolds across the page. One newly opened accent panel extends a small floor plan, while an oversized pencil rests along the leading fold to show the design is still being shaped." {...props}>
    <InkObject name="growing-plan" outline="m66 161 63-18 60 23 61-18 68 25-13 136-61-24-61 21-62-23-66 18Z">
      <path d="m250 148 68 25-13 136-61-24Z" fill={ACCENT} stroke="none" />
      <path d="m129 143-8 140m68-117-6 140m67-158-6 137m-157-97 26-8-4 47-25 7m61-40 27 10-2 46-28-10m57-37 29-7-2 45-29 8" />
    </InkObject>
    <InkObject name="plan-pencil" outline="m274 90 18-4 44 188-6 25-14-20Z" fill="currentColor" stroke="none">
      <path d="m279 108 17-4m18 158 20-5m-18 22 14 20" stroke={SURFACE} />
    </InkObject>
  </InkIllustration>;
}
