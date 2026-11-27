import { ACCENT, SURFACE, InkIllustration, InkObject } from './InkIllustration.jsx';

export function ScheduledTasks(props) {
  return (
    <InkIllustration scene="scheduled-tasks" title="Tasks running on schedule" description="A large accent-colored clock rests above a small task terminal. A curling receipt of checked tasks emerges below, connecting time to work getting done automatically." {...props}>
      <path d="M76 286h25m197-3h27M125 302l-6 22m153-20 9 20" />
      <InkObject name="task-terminal" outline="M94 220 244 207 292 231 290 299 139 314 94 289Z">
        <path d="m94 220 45 23 153-12m-153 12v71" />
        <path d="m153 258 119-12v18l-119 12Z" fill="currentColor" stroke="none" />
      </InkObject>
      <path d="m176 243 4 23q1 9 13 6l60-6-1-28Z" fill={SURFACE} />
      <InkObject name="task-receipt" outline="M156 266 246 257q-8 28 8 43 4 8-8 12l-79 8q-21-18-11-54Z">
        <path d="m170 282 5 5 9-11m10 3 35-4m-57 26 6 5 8-10m10 3 31-4" />
      </InkObject>
      <g data-part="clock">
        <path d="m137 188-10 24m86-20 8 18" strokeWidth="var(--illustration-stroke-width, 2.0)" />
        <InkObject name="clock-body" outline="M169 78c70-8 97 90 40 124-58 34-115-28-89-82q15-34 49-42Z" fill={ACCENT} stroke="none">
          <circle cx="174" cy="143" r="47" fill={SURFACE} />
          <path d="M174 111v32l25 14m-25-54v5m39 35h-5m-34 40v-5m-39-35h5" />
          <circle cx="174" cy="143" r="4" fill="currentColor" stroke="none" />
        </InkObject>
        <path d="m127 94-14-10m107 0 11-12" />
      </g>
    </InkIllustration>
  );
}

export function SmartSorting(props) {
  return (
    <InkIllustration scene="smart-sorting" title="Automatically sorting incoming work" description="Papers marked with circles and triangles enter one angled sorting machine. Matching circle and triangle papers emerge into two separate attached output trays." {...props}>
      <path d="M51 330h51m169 8 58-10m-212-35-3 24m168-27 6 20" />
      <InkObject name="sorting-machine" outline="m92 191 66-35 143 35v91l-67 38-142-35Z">
        <path d="m92 191 142 34 67-34m-67 34v95" />
        <path d="m107 212 112 27v63l-112-27Z" fill={ACCENT} stroke="none" />
        <path d="m103 213 50 11v11l-50-11Zm66 15 50 11v11l-50-11Z" fill="currentColor" stroke="none" />
        <path d="m131 188 43-22 89 22-43 23Z" fill="currentColor" stroke="none" />
      </InkObject>
      <InkObject name="incoming-sort-card" outline="m132 90 54-10 16 106-54 10Z">
        <circle cx="163" cy="116" r="9" />
        <path d="m148 143 30-5m-27 19 26-5" />
      </InkObject>
      <InkObject name="incoming-tag" outline="m218 71 47 9-13 81-46-9Z" fill={ACCENT} stroke="none">
        <path d="m238 95 9 20-21-4Zm-15 37 23 4" />
      </InkObject>
      <path d="m131 188 89 23 43-23v4l-43 23-89-23Z" fill={SURFACE} />
      <path d="m99 272 51 12-16 17-51-12Zm69 19 51 12-16 17-51-12Z" fill={SURFACE} />
      <InkObject name="sorted-card" outline="m110 221 38 9-5 61-38-9Z">
        <circle cx="126" cy="253" r="8" />
        <path d="m115 274 19 5" />
      </InkObject>
      <InkObject name="triangle-output" outline="m177 236 38 9-5 61-38-9Z">
        <path d="m191 260 9 19-20-4Zm-10 31 19 4" />
      </InkObject>
      <path d="m83 289 51 12 16-17v10l-16 17-51-12Zm69 19 51 12 16-17v10l-16 17-51-12Z" fill={SURFACE} />
      <path d="m112 131-10-9m190 20 12-7m-93 50-3 12" />
    </InkIllustration>
  );
}

export function ConnectedApps(props) {
  return (
    <InkIllustration scene="connected-apps" title="Connected apps working together" description="Two angled app devices are joined by two cable runs meeting at one fitted plug and socket. The pins are enclosed at the connector seam." {...props}>
      <path d="M116 267c-35 47 19 69 32 40q6-20 19.5-23.5M265 247c41 33 15 79-14 53-20-23-23-33-43.5-27.5" />
      <InkObject name="left-app" outline="m69 116 103-21q10-2 12 9l23 142q2 10-9 12l-104 21q-9 2-11-8L59 129q-2-11 10-13Z">
        <path d="m73 134 97-20 20 123-97 20Z" fill={ACCENT} stroke="none" />
        <path d="m108 157 37-7 6 33-38 7Z" fill={SURFACE} />
        <path d="m115 216 51-11m-43 20 29-6" />
      </InkObject>
      <InkObject name="right-app" outline="m236 91 88 20q9 2 7 11l-27 126q-2 9-12 7l-87-19q-10-2-8-12l28-124q2-11 11-9Z">
        <path d="m236 111 76 17-17 77-76-17Z" fill={SURFACE} />
        <path d="m244 137 15-8 13 13-5 17-19 1-9-13Zm-17 77 52 11" />
        <circle cx="261" cy="146" r="5" fill="currentColor" stroke="none" />
      </InkObject>
      <InkObject name="plug-socket" outline="m185 257 17-5 11 41-17 5Z" />
      <InkObject name="connected-plug" outline="m162 263 23-6 11 41-23 6Z" fill={ACCENT} stroke="none">
        <path d="m166 272 22-6m-18 23 21-6" />
      </InkObject>
      <path d="M97 82l-6-14m208 8 9-10" />
    </InkIllustration>
  );
}

export function AutomatedReports(props) {
  return (
    <InkIllustration scene="automated-reports" title="Reports prepared automatically" description="A small three-quarter printer produces a broad accent report with a simple chart. The paper passes through the output slot and rests over the front tray." {...props}>
      <path d="m78 305 39 8m165 3 42-12" />
      <InkObject name="printer" outline="m87 181 71-34 146 29v100l-70 35-147-30Z">
        <path d="m87 181 147 30 70-35m-70 35v100" />
        <path d="m118 181 52-25 98 20-52 26Z" fill={SURFACE} />
        <path d="m104 225 112 23v23l-112-23Z" fill="currentColor" stroke="none" />
        <circle cx="279" cy="218" r="6" fill={ACCENT} stroke="none" />
      </InkObject>
      <InkObject name="paper-feed" outline="m151 87 89 17-4 81-88-18Z">
        <path d="m166 109 56 11m-56 5 44 9" />
      </InkObject>
      <path d="m102 250 115 24 7 47-115-24Z" fill={SURFACE} />
      <InkObject name="printed-report" outline="m115 242 91 18c-5 25 2 55 18 77l-91-18q-24-33-18-77Z" fill={ACCENT} stroke="none">
        <path d="m139 285 12 2.5 2 19.4-12-2.5Zm19-7 12 2.5 4 30.7-12-2.45Zm19-8 12 2.5 6 43-12-2.4Z" fill="currentColor" stroke="none" />
        <path d="m134 303 70 14.35" />
      </InkObject>
    </InkIllustration>
  );
}
