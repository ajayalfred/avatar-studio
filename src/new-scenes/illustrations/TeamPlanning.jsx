import { ACCENT, SURFACE, InkIllustration, InkObject } from './InkIllustration.jsx';

/** Two distinct people connect their gestures through one shared planning board. */
export function TeamPlanning(props) {
  return (
    <InkIllustration
      scene="team-planning"
      title="A team planning together"
      description="Two teammates arrange a plan on a shared board. One points to the next step while the other brings a note, with a broad accent shirt balancing the diagram."
      {...props}
    >
      <path d="m161 235-11 78m97-78 14 79" />
      <InkObject name="planning-board" outline="M118 84q89-5 168 2l-2 148-168-1Z">
        <path d="m139 110 32-1 1 27-33 1Zm66 1 56 1-1 26-55-1Z" fill={ACCENT} stroke="none" />
        <path d="m154 137 1 20h37m41-19v19h-41v14" />
        <path d="m175 174 34 1v25l-34-1Z" fill={SURFACE} />
        <path d="m186 186 5 5 9-11" stroke="currentColor" />
        <path d="m136 217 17 1m82-2 28 1" />
      </InkObject>
      <g data-part="left-teammate">
        <path d="m70 239-5 73 12 1 14-59 2 61 13-1 5-79Z" fill="currentColor" stroke="none" />
        <path d="m65 310-13 11q-3 5 4 5l22-1-1-13Zm28 4-4 10q0 4 7 4l21-1q1-6-12-11Z" fill={SURFACE} />
        <path d="M68 167q-17 13-17 45l16 8-1 26q22 9 47-2l-4-47 13-6-11-23-16-6Z" fill={ACCENT} stroke="none" />
        <path d="m67 188-7 24q0 4 5 5l17 1v-8l-12-4 6-15Z" fill={SURFACE} />
        <InkObject name="pointing-arm" outline="m109 197 21-14 25-30 8-8q5-4 7 0l-5 11-26 37q-5 7-24 15Z" />
        <path d="m96 160-1 12q-9 8-20-1l3-15Z" fill={SURFACE} />
        <path d="M72 125c-11-2-15 7-11 17-5 11 3 17 11 15l22-22-4-18Z" fill="currentColor" stroke="none" />
        <path d="M77 128q19-11 22 8l-1 7 4 7-6 2q-1 15-15 11l-10-11q-6-10 0-13l5 4Z" fill={SURFACE} />
        <path d="m89 142 1 2m-3 11 6-1m-12-26q-6 11-14 12" />
        <path d="M63 128q-4-17 11-18c2-10 17-9 21 0q13 2 9 14l-7 7q-7-13-21 3Z" fill="currentColor" stroke="none" />
      </g>
      <g data-part="right-teammate">
        <path d="M283 126q22-8 28 12l6 29-38-1-6-23Z" fill="currentColor" stroke="none" />
        <InkObject name="resting-arm" outline="M313 181q8-3 12 7l12 32q3 11-7 15l-21 6-3-9 19-9-14-32Z" />
        <path d="m285 242 4 69 13 1 3-48 14 46 13-3-11-65Z" fill={SURFACE} />
        <path d="m289 309-10 12q-1 5 6 5l20-1-3-14Zm29-2 5 13 22 1q3-5-14-16Z" fill="currentColor" stroke="none" />
        <InkObject name="note-arm" outline="m274 200-8 11q-4 4-10-1l-19-18q-6-5-3-10 4-5 9-1l20 18 4-9Z" />
        <InkObject name="planning-torso" outline="M284 176q-8 0-13 10l-7 12 15 8 5-8-3 48q19 7 38 1l-2-47q5-13-1-19-5-6-13-6Z">
          <path d="m268 195 13 7m28-12 7 16m-19 30 16-4" />
        </InkObject>
        <path d="m288 162 14-2 3 16q-5 8-17 1Z" fill={SURFACE} />
        <path d="M285 132q-10 4-10 19l-4 5 5 4q0 12 14 10l12-9 2-20q-14 4-19-9Z" fill={SURFACE} />
        <path d="m283 150-1 2m5 10-6-1" />
        <path d="m229 173 15-13 16 20-15 12Z" fill={ACCENT} stroke="none" />
        <path d="m244 188-7-4q-5-4-2-7 2-2 6 1l6 5Z" fill={SURFACE} />
      </g>
      <path d="M47 334h78m142 1 79-1" />
    </InkIllustration>
  );
}
