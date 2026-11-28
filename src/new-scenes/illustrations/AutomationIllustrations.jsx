import { ACCENT, SURFACE, InkIllustration, InkObject } from './InkIllustration.jsx';

/** Six selected editorial illustrations grounded in scheduled tasks and integration triggers. */
export function DailyBriefing(props) {
  return (
    <InkIllustration backdrop scene="daily-briefing" title="Your daily briefing, already prepared" description="Morning light rises behind an unattended desk. A generous checked briefing curls in front of the open laptop, ready before the first cup of coffee." {...props}>
      <path d="M68 205V82q76-12 151 0v98M68 160h151" />
      <path d="M91 159a53 53 0 0 1 106 0Z" fill={SURFACE} />
      <path d="m143 86-1-16m-40 33-11-12m92 13 12-11M77 278l-4 48m239-41 3 40" />
      <InkObject name="briefing-desk" outline="M51 274 113 240 365 268 290 297Z" />
      <InkObject name="briefing-laptop" outline="m169 169 133-12q9-1 10 9l5 94-135 12Z">
        <path d="m182 183 117-11 4 74-117 11Z" fill="currentColor" stroke="none" />
        <path d="m206 203 8 8 15-19m9 7 42-4m-71 32 70-6" stroke={SURFACE} />
      </InkObject>
      <path d="m182 272-35 12 142 15 28-39Z" fill={SURFACE} />
      <path d="m195 275 85-8-18 12-78 7" />
      <InkObject name="morning-brief" outline="M86 205q42 10 87 1l-6 65q-2 27 18 47l-91-5q-17-20-14-43Z" fill={ACCENT} stroke="none">
        <path d="m99 228 8 8 13-15m9 9 24-1m-55 28 8 8 13-15m9 8 23-1m-56 29 9 8 12-15m10 8 21 1" />
      </InkObject>
      <ellipse cx="344" cy="274" rx="21" ry="4" fill={SURFACE} />
      <path d="M348 240c24-12 43 14 13 18m-18-40q-7-8 0-16" />
      <InkObject name="coffee-cup" outline="m329 230 29 1-3 34q-14 14-27-1Z">
        <path d="M329 233q14 8 29 0" />
      </InkObject>
    </InkIllustration>
  );
}

export function MessageTrigger(props) {
  return (
    <InkIllustration backdrop scene="message-trigger" title="A new message sets an agent to work" description="An oversized incoming conversation bubble pulls a cord on a service bell. Below, a task card is being completed: a visual metaphor for a polling automation responding to a new message." {...props}>
      <path d="M135 169c-25 31 8 54 48 55l35-1" />
      <InkObject name="trigger-bubble" outline="M68 85q-10 0-11 12l-8 67q-1 12 11 13l24 3-8 25 34-22 55 6q12 1 13-11l8-67q2-12-11-13Z">
        <path d="m78 121 77 9m-80 10 55 6m-58 12 67 7" />
      </InkObject>
      <path d="M232 160v13" />
      <InkObject name="bell-pedestal" outline="M179 225q49 14 108-5l-1 10q-54 17-108 4Z">
        <path d="M180 229q51 13 106-5" />
      </InkObject>
      <InkObject name="event-bell" outline="M185 219c7-6 4-27 17-39 14-15 39-15 54-5 16 11 11 27 24 37l2 7q-47 17-98 7Z">
        <path d="M201 192q9-17 29-16m-36 43q41 9 76-3" />
      </InkObject>
      <InkObject name="bell-button" outline="M222 156q9-4 18-1v6q-9 4-18 1Z">
        <path d="M223 158q8 2 16-1" />
      </InkObject>
      <path d="m267 147 12-12m-8 29 19-4M158 239l-14 26" />
      <InkObject name="message-task" outline="m140 260 134-12 8 86-134 12Z">
        <path d="m150 270 39-4 6 62-39 4Z" fill={ACCENT} stroke="none" />
        <path d="m158 281 9 8 15-18m11 8 60-5m-92 34 9 8 15-18m10 8 60-5m-89 31 55-5" />
      </InkObject>
    </InkIllustration>
  );
}

export function TicketToTask(props) {
  return (
    <InkIllustration backdrop scene="ticket-to-task" title="A new ticket becomes an agent task" description="An issue ticket folds into a paper aircraft and flies toward a session window. The window holds a completed task, linking incoming tickets with agent work." {...props}>
      <path d="M74 270c16 54 85 54 105 22m-97-4-12 11m27 3-4 15" strokeDasharray="5 8" />
      <InkObject name="ticket-session" outline="m208 70 122 26q10 2 8 12l-29 145q-2 11-13 8l-122-26q-10-2-8-13l29-141q2-13 13-11Z">
        <path d="m196 105 136 29" />
        <circle cx="210" cy="94" r="3" fill="currentColor" stroke="none" />
        <circle cx="223" cy="97" r="3" fill="currentColor" stroke="none" />
        <path d="m229 147 16 22 35-32m-73 51 80 17m-85 4 57 12" />
      </InkObject>
      <InkObject name="ticket-sheet" outline="m76 146 86 17-24 120-86-17 8-36q14-2 16-13t-9-18Z">
        <circle cx="112" cy="178" r="10" />
        <path d="m87 202 45 9m-49 10 34 8m-41 21 41 9" />
      </InkObject>
      <InkObject name="ticket-plane" outline="m123 228 162-64-64 133-30-51-55 17 12-29Z" fill={ACCENT} stroke="none">
        <path d="m148 234 137-70-94 82m0 0 30 51" />
      </InkObject>
      <path d="m292 64 8-15m14 23 15-8" />
    </InkIllustration>
  );
}

export function AgentDispatch(props) {
  return (
    <InkIllustration backdrop scene="agent-dispatch" title="A scheduler dispatches agent tasks automatically" description="An oversized clock scheduler sends three curved routes to independent worker sessions. One task is complete, one is running, and one is queued; no person needs to conduct the work." {...props}>
      <path d="M164 182Q155 130 209 99m-24 115q43-60 87-40m-103 78q83-13 133 29" />
      <g transform="rotate(-12 222 98)">
        <InkObject name="dispatch-worker-one" outline="M185 62h73v68h-73Z">
          <path d="M185 78h73m-57 18 8 9 19-19m-27 30h37" />
        </InkObject>
      </g>
      <g transform="rotate(9 302 180)">
        <InkObject name="dispatch-worker-two" outline="M267 145h73v68h-73Z">
          <path d="M267 161h73m-35 14a12 12 0 1 1-13 18m0 0 1-9m-1 9 9-1m-19 10h36" />
        </InkObject>
      </g>
      <g transform="rotate(-5 306 287)">
        <InkObject name="dispatch-worker-three" outline="M271 252h73v68h-73Z">
          <path d="M271 268h73m-56 16h37m-37 13h24" />
          <circle cx="280" cy="284" r="2" fill="currentColor" stroke="none" />
          <circle cx="280" cy="297" r="2" fill="currentColor" stroke="none" />
        </InkObject>
      </g>
      <path d="m102 267-14 39m74-37 17 30M111 148l-3-17q13-8 26-3l3 18" />
      <InkObject name="dispatch-scheduler" outline="M122 150c79-10 98 105 36 127-63 23-111-51-79-98q16-26 43-29Z" fill={ACCENT} stroke="none">
        <circle cx="130" cy="215" r="47" fill={SURFACE} />
        <path d="M130 183v32l24-12m-24-27v5m39 34h-5m-34 39v-5m-39-34h5" />
        <circle cx="130" cy="215" r="4" fill="currentColor" stroke="none" />
      </InkObject>
    </InkIllustration>
  );
}

export function OvernightRun(props) {
  return (
    <InkIllustration backdrop scene="overnight-run" title="Work continues while you rest" description="A person sleeps with their cheek on a bent forearm beside a working laptop. A crescent moon and the laptop's checked task show unattended overnight execution." {...props}>
      <InkObject name="night-window" outline="M235 65h104v131H235Z">
        <path d="M296 84q-26 25 7 42-43 10-44-20-1-20 37-22Z" fill={ACCENT} stroke="none" />
        <path d="m313 149 0 9m-4-5h8m-62-72v7m-4-3h8" />
      </InkObject>
      <path d="m64 291 265 3m-241 0-6 44m221-44 8 46" />
      <InkObject name="sleeper-body" outline="M123 204q-31-4-47 25l-17 43q35 14 85 7l42-15-18-30-16-22Z" fill={ACCENT} stroke="none">
        <path d="m92 236-12 25m67-33 11 26" />
      </InkObject>
      <InkObject name="sleeper-forearm" outline="M98 252q11-9 31-9l40 3 11-3q13-2 16 7 1 7-12 10l-55 15q-29 1-31-9Z">
        <path d="m160 250 14 6m-61 4 19 2" />
      </InkObject>
      <InkObject name="sleeping-head" outline="M131 186q25-3 37 17l4 14 9 7-10 6q-9 22-28 15-29-9-29-31Z">
        <path d="M119 226q-13-3-15-17-5-31 24-37 24-6 38 12l2 20q-17-1-25-15-1 22-24 24Z" fill="currentColor" stroke="none" />
        <path d="m148 220q6 6 12 1m0 13 5-1" />
      </InkObject>
      <InkObject name="night-laptop" outline="m220 209 111 12-19 72-110-12Z">
        <path d="m229 222 87 9-13 48-87-9Z" fill="currentColor" stroke="none" />
        <path d="m242 242 11 11 22-20m-40 27 52 5" stroke={SURFACE} />
      </InkObject>
      <path d="m202 281-26 10 112 12 24-10Z" fill={SURFACE} />
      <path d="m199 123-9-7 10-4-9-7m11-11 7-4-6-6 8-3" />
    </InkIllustration>
  );
}

export function RunHistory(props) {
  return (
    <InkIllustration backdrop scene="run-history" title="A clear record of completed runs" description="Two large completed-run sheets sit at gentle opposing angles beside a clock. One complete earlier check remains visible above the dominant current record; there are no extra binding or stand lines." {...props}>
      <InkObject name="earlier-run" outline="M118 111 263 101 276 277 131 287Z">
        <path d="m150 129 10 9 20-22m20 9 37-3" />
      </InkObject>
      <InkObject name="latest-run" outline="m103 163 147 12-8 149-147-12Z" fill={ACCENT} stroke="none">
        <path d="m122 187 108 9m-103 19 10 11 23-20m-36 42 10 11 23-20m-37 46 10 11 23-20m19-57 35 3m-37 33 35 3m-38 37 35 3" />
      </InkObject>
      <InkObject name="history-clock" outline="M287 232c41-5 59 52 26 72-34 20-69-17-53-49q8-20 27-23Z">
        <path d="M291 247v22l15 10m-15-38v3m28 26h-4m-24 24v-4m-23-20h4" />
      </InkObject>
    </InkIllustration>
  );
}
