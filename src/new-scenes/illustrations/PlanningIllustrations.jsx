import { ACCENT, SURFACE, InkIllustration, InkObject } from './InkIllustration.jsx';

export function ProductRoadmap(props) {
  return (
    <InkIllustration scene="product-roadmap" title="Mapping a product roadmap" description="A folded paper map carries a winding route toward an upright goal flag. Alternating fold directions share their edges, and one broad accent panel gives the plan a clear focus." {...props}>
      <InkObject name="roadmap-paper" outline="m77 165 59-22 59 22 59-22 63 22-12 137-59-22-59 22-59-22-63 22Z">
        <path d="m195 165 59-22-8 137-59 22Z" fill={ACCENT} stroke="none" />
        <path d="m136 143-8 137m67-115-8 137m67-159-8 137" />
        <path d="M92 263c37-3 17-60 54-51 26 7 13 59 44 52 28-6 13-54 52-45 22 5 42 2 51-16" strokeDasharray="5 7" />
        <circle cx="92" cy="263" r="6" fill="currentColor" stroke="none" />
        <circle cx="289" cy="211" r="9" fill={SURFACE} />
      </InkObject>
      <path d="m277 211 4-101m-3 17 37 6-12 12 12 13-37-7Z" fill={SURFACE} />
      <path d="m275 113 3 38 37 7-12-13 12-12Z" fill="currentColor" stroke="none" />
      <path d="m56 324 54-7m156 5 47 10M93 131l-7-12" />
    </InkIllustration>
  );
}

export function CalendarSchedule(props) {
  return (
    <InkIllustration scene="calendar-schedule" title="Making room on the calendar" description="A slightly tilted desk calendar stands on a folded support. An accent date card sits over the calendar grid, with a pen resting in the foreground." {...props}>
      <g transform="rotate(-7 200 200)">
        <path d="m268 126 44 164-29 15-21-87" fill={SURFACE} />
        <InkObject name="calendar" outline="m91 132 187-14 11 171-187 14Z">
          <path d="m91 132 187-14 3 39-187 14Z" fill={ACCENT} stroke="none" />
          <path d="m113 188 149-11m-148 38 150-11m-148 38 150-11m-148 38 150-11m-124-78 6 99m30-102 7 99m30-102 7 99" />
        </InkObject>
        <path d="M125 146v-33q0-10 9-10t9 10v18m44 11v-33q0-10 9-10t9 10v18m43 11v-32q0-10 9-10t9 10v18" />
        <InkObject name="selected-date" outline="m163 217 57-4 4 51-57 4Z" fill={ACCENT} stroke="none">
          <path d="m177 242 10 9 20-24" />
        </InkObject>
      </g>
      <path d="m252 320 56-32 12 20-56 32-20 2Z" fill="currentColor" stroke="none" />
      <path d="m244 342 8-22 12 20Z" fill={SURFACE} />
      <path d="m73 325 52 7m5-226-5-13m167 8 8-11" />
    </InkIllustration>
  );
}

export function PriorityBoard(props) {
  return (
    <InkIllustration scene="priority-board" title="Putting priorities in order" description="A freestanding planning board holds three large task notes arranged from first priority to later work. The leading note is a solid accent mass, while clean ink connections explain the sequence." {...props}>
      <path d="m143 252-18 76m116-66 20 69m-67-70 2 45" />
      <InkObject name="priority-board" outline="m78 105 230 20-7 146-230-20Z">
        <path d="m93 126 193 16m-193 90 187 16" />
        <path d="m148 170 23 2 14 30 20 2m41-12 18 2" />
      </InkObject>
      <InkObject name="first-priority" outline="m98 145 61 5-5 61-62-5Z" fill={ACCENT} stroke="none">
        <path d="m114 173 9 9 20-25m-36 38 33 2" />
      </InkObject>
      <InkObject name="second-priority" outline="m181 171 54 5-5 53-54-5Z">
        <path d="m191 191 29 3m-30 11 22 2" />
      </InkObject>
      <InkObject name="later-priority" outline="m256 155 42 5-4 42-42-5Z">
        <path d="m264 173 22 2m-23 10 16 2" />
      </InkObject>
      <circle cx="130" cy="154" r="3" fill="currentColor" stroke="none" />
      <circle cx="207" cy="181" r="3" fill="currentColor" stroke="none" />
      <path d="m63 337 68 3m130 5 47-5" />
    </InkIllustration>
  );
}
