import { ACCENT, SURFACE, InkIllustration, InkObject, strokeWeight } from './InkIllustration.jsx';

/** An upward diagonal and a curved exhaust give the otherwise static scene momentum. */
export function SuccessfulLaunch(props) {
  return (
    <InkIllustration
      scene="successful-launch"
      title="A successful launch"
      description="A bright rocket lifts diagonally out of a curling exhaust trail. A checked mission badge and a few small stars mark a successful launch."
      {...props}
    >
      <g data-part="exhaust">
        <path d="M175 259c-8 40-45 35-47 61-1 14 18 19 26 11 11-12-7-23-18-12-16 17-48 10-51-6-2-11 12-17 19-10" />
        <path d="M154 259c-4 24-33 24-44 40m44-6-9 8" stroke="currentColor" />
        <path d="M70 327q7 12 20 10m73 2 26-4" />
      </g>
      <g data-part="rocket" transform="rotate(26 200 200)">
        <path d="M171 184q-27 17-28 63l32-14Zm57-1q27 17 29 63l-32-13Z" fill="currentColor" stroke="none" />
        <InkObject name="rocket-exhaust" outline="M177 239q-3 26 22 52 22-26 23-52Z">
          <path d="M189 242q-3 14 10 29 11-15 12-29Z" fill={ACCENT} stroke="none" />
        </InkObject>
        <path d="m177 237 3 8h39l4-8Z" fill={SURFACE} />
        <InkObject name="rocket-body" outline="M200 75c-27 22-39 49-35 97l11 65h47l11-65c4-46-8-75-34-97Z" fill={ACCENT} stroke="none">
          <path d="M200 75q-22 18-30 43 30-11 60 0-8-25-30-43Z" fill={SURFACE} />
          <circle cx="200" cy="156" r="22" fill={SURFACE} />
          <circle cx="200" cy="156" r="13" fill="currentColor" stroke="none" />
          <path d="m205 146 5 4" stroke={SURFACE} />
          <path d="m172 219 55 1m-27-21v36" />
        </InkObject>
      </g>
      <g data-part="mission-complete">
        <path d="M310 207c28-5 43 29 23 47-21 20-52 0-47-23q4-19 24-24Z" fill={SURFACE} />
        <path d="m299 232 10 10 16-22" stroke="currentColor" strokeWidth={strokeWeight(4)} />
      </g>
      <g data-part="sky">
        <path d="M102 143q12 0 15-14 0 13 14 16-13-1-16 13-1-13-13-15Zm188-61q8 0 10-10 0 10 10 11-10 1-11 11-1-10-9-12Z" />
        <path d="m77 229 14-8m-12 31 14-1m211-109 11-7m-20 23 16 1" stroke="currentColor" />
      </g>
    </InkIllustration>
  );
}
