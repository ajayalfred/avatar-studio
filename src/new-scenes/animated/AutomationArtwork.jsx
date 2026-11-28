import { ACCENT, SURFACE, InkObject } from '../illustrations/InkIllustration.jsx';
import { MotionFrame, Reveal, Draw } from './MotionPrimitives.jsx';

export function MessageTriggerArtwork(props) {
  return <MotionFrame scene="message-trigger" title="Message Trigger — a message sets work in motion" description="A message arrives as the bell and task card assemble. A small signal travels along the cord, the button presses, and the bell rings with a short settling motion." {...props}>
    <Draw d="M135 169c-25 31 8 54 48 55l35-1" start={100} duration={800} length={130} data-flow-transfer="0,.25" />
    <Reveal name="message" bounds={[43, 78, 148, 134]} start={0} offset={[-14, -8]}>
      <InkObject name="trigger-bubble" outline="M68 85q-10 0-11 12l-8 67q-1 12 11 13l24 3-8 25 34-22 55 6q12 1 13-11l8-67q2-12-11-13Z">
        <Draw data-flow-source="" d="m78 121 77 9" start={350} duration={320} length={78} />
        <Draw data-flow-source="" d="m75 140 55 6" start={480} duration={320} length={56} />
        <Draw data-flow-source="" d="m72 158 67 7" start={610} duration={320} length={68} />
      </InkObject>
    </Reveal>
    <Draw d="M232 160v13" start={200} duration={400} length={13} />
    <Reveal name="bell-base" bounds={[175, 217, 117, 31]} start={60} offset={[0, 5]}>
      <InkObject name="bell-pedestal" outline="M179 225q49 14 108-5l-1 10q-54 17-108 4Z"><path d="M180 229q51 13 106-5" /></InkObject>
    </Reveal>
    <Reveal name="bell" bounds={[174, 163, 117, 81]} start={160}>
      <InkObject name="event-bell" outline="M185 219c7-6 4-27 17-39 14-15 39-15 54-5 16 11 11 27 24 37l2 7q-47 17-98 7Z"><path d="M201 192q9-17 29-16m-36 43q41 9 76-3" /></InkObject>
    </Reveal>
    <Reveal name="button" bounds={[216, 150, 31, 20]} start={190} offset={[0, 3]}>
      <InkObject name="bell-button" outline="M222 156q9-4 18-1v6q-9 4-18 1Z"><path d="M223 158q8 2 16-1" /></InkObject>
    </Reveal>
    <g data-motion-part="ring-marks"><Draw d="m267 147 12-12m-8 29 19-4" start={900} duration={300} length={45} /></g>
    <Draw data-flow-transfer=".35,.5" d="M158 239l-14 26" start={500} duration={300} length={30} />
    <Reveal accent name="task" bounds={[134, 241, 155, 112]} start={240} offset={[0, 12]}>
      <InkObject name="message-task" outline="m140 260 134-12 8 86-134 12Z">
        <path d="m150 270 39-4 6 62-39 4Z" fill={ACCENT} stroke="none" />
        <Draw data-flow-result="0" d="m158 281 9 8 15-18" start={900} duration={330} length={36} />
        <Draw data-flow-work="" d="m193 279 60-5" start={760} duration={340} length={61} />
        <Draw data-flow-result="1" d="m161 308 9 8 15-18" start={1320} duration={330} length={36} />
        <Draw data-flow-work="" d="m195 306 60-5" start={1180} duration={340} length={61} />
        <Draw data-flow-work="" d="m166 332 55-5" start={1520} duration={350} length={56} />
      </InkObject>
    </Reveal>
  </MotionFrame>;
}

export function TicketToTaskArtwork(props) {
  return <MotionFrame scene="ticket-to-task" title="Ticket to Task — an issue takes flight" description="The issue and result window build together while a paper aircraft sweeps into place. Its quiet bank and moving dashed wake keep the handoff alive." {...props}>
    <path data-motion-part="flight-trail" data-motion-draw="100,900" data-length="130" d="M74 270c16 54 85 54 105 22" strokeDasharray="5 8" />
    <Draw d="m82 288-12 11m27 3-4 15" start={350} duration={500} length={34} strokeDasharray="5 8" />
    <Reveal name="session" bounds={[159, 62, 187, 207]} start={100} offset={[16, 0]}>
      <InkObject name="ticket-session" outline="m208 70 122 26q10 2 8 12l-29 145q-2 11-13 8l-122-26q-10-2-8-13l29-141q2-13 13-11Z">
        <Draw d="m196 105 136 29" start={350} duration={440} length={140} />
        <circle cx="210" cy="94" r="3" fill="currentColor" stroke="none" /><circle cx="223" cy="97" r="3" fill="currentColor" stroke="none" />
        <Draw data-flow-result="0" d="m229 147 16 22 35-32" start={1150} duration={430} length={76} />
        <Draw d="m207 188 80 17" start={650} duration={380} length={82} />
        <Draw d="m202 209 57 12" start={850} duration={380} length={59} />
      </InkObject>
    </Reveal>
    <Reveal name="ticket" bounds={[45, 139, 125, 151]} start={20} offset={[-14, 8]}>
      <InkObject name="ticket-sheet" outline="m76 146 86 17-24 120-86-17 8-36q14-2 16-13t-9-18Z">
        <circle cx="112" cy="178" r="10" /><Draw data-flow-source="" d="m87 202 45 9m-49 10 34 8m-41 21 41 9" start={420} duration={650} length={150} />
      </InkObject>
    </Reveal>
    <Reveal accent name="plane" bounds={[68, 142, 228, 193]} start={180} duration={950} offset={[-42, 28]} direction="right">
      <InkObject name="ticket-plane" outline="m123 228 162-64-64 133-30-51-55 17 12-29Z" fill={ACCENT} stroke="none"><Draw d="m148 234 137-70-94 82m0 0 30 51" start={650} duration={650} length={350} /></InkObject>
    </Reveal>
    <Draw d="m292 64 8-15m14 23 15-8" start={350} duration={550} length={90} />
  </MotionFrame>;
}

export function AgentDispatchArtwork(props) {
  return <MotionFrame scene="agent-dispatch" title="Scheduled Dispatch — work leaves on time" description="Clock, routes and three worker sessions assemble concurrently. Clock hands advance, ink signals travel out along the routes, and a worker's spinner keeps turning." {...props}>
    <Draw data-flow-transfer=".03,.2" d="M164 182Q155 130 209 99" start={100} duration={700} length={105} />
    <Draw data-flow-transfer=".19,.36" d="M185 214q43-60 87-40" start={150} duration={700} length={110} />
    <Draw data-flow-transfer=".35,.52" d="M169 252q83-13 133 29" start={200} duration={700} length={143} />
    <Reveal name="worker-one" bounds={[175, 45, 98, 100]} start={50} offset={[0, -10]}><g transform="rotate(-12 222 98)"><InkObject name="dispatch-worker-one" outline="M185 62h73v68h-73Z">
      <path d="M185 78h73" /><Draw data-flow-result="0" d="m201 96 8 9 19-19" start={1050} duration={350} length={40} /><Draw d="m201 116h37" start={700} duration={350} length={37} />
    </InkObject></g></Reveal>
    <Reveal name="worker-two" bounds={[254, 132, 98, 96]} start={140} offset={[12, 0]}><g transform="rotate(9 302 180)"><InkObject name="dispatch-worker-two" outline="M267 145h73v68h-73Z">
      <path d="M267 161h73" /><g data-motion-part="worker-spinner"><path d="m305 175a12 12 0 1 1-13 18m0 0 1-9m-1 9 9-1" /></g><Draw d="m282 202h36" start={800} duration={350} length={36} />
    </InkObject></g></Reveal>
    <Reveal name="worker-three" bounds={[260, 241, 96, 91]} start={230} offset={[8, 9]}><g transform="rotate(-5 306 287)"><InkObject name="dispatch-worker-three" outline="M271 252h73v68h-73Z">
      <path d="M271 268h73" /><Draw d="m288 284h37m-37 13h24" start={850} duration={500} length={70} /><circle data-motion-part="queue-one" cx="280" cy="284" r="2" fill="currentColor" stroke="none" /><circle data-motion-part="queue-two" cx="280" cy="297" r="2" fill="currentColor" stroke="none" />
    </InkObject></g></Reveal>
    <g data-motion-part="clock-assembly" data-accent-bounce="clock">
    <Draw d="m102 267-14 39m74-37 17 30M111 148l-3-17q13-8 26-3l3 18" start={100} duration={600} length={140} />
    <Reveal name="scheduler" bounds={[64, 140, 144, 148]} start={80} offset={[-10, 5]}>
      <InkObject name="dispatch-scheduler" outline="M122 150c79-10 98 105 36 127-63 23-111-51-79-98q16-26 43-29Z" fill={ACCENT} stroke="none">
        <circle cx="130" cy="215" r="47" fill={SURFACE} />
        <path data-motion-part="dispatch-minute" d="M130 183v32" /><path data-motion-part="dispatch-hour" d="M130 215l24-12" />
        <path d="m130 176v5m39 34h-5m-34 39v-5m-39-34h5" /><circle cx="130" cy="215" r="4" fill="currentColor" stroke="none" />
      </InkObject>
    </Reveal>
    </g>
  </MotionFrame>;
}

export function OvernightRunArtwork(props) {
  return <MotionFrame scene="overnight-run" title="Overnight Run — asleep while work continues" description="The moonlit desk and sleeping person settle together. A soft breathing chest, drifting sleep marks, twinkling stars and a working screen cursor continue quietly." {...props}>
    <Reveal name="night-window" bounds={[229, 58, 117, 145]} start={0} offset={[0, -9]}>
      <InkObject name="night-window" outline="M235 65h104v131H235Z">
        <path data-motion-part="moon" data-accent-bounce="moon" d="M296 84q-26 25 7 42-43 10-44-20-1-20 37-22Z" fill={ACCENT} stroke="none" />
        <path data-motion-part="star-one" d="m313 149 0 9m-4-5h8" /><path data-motion-part="star-two" d="m255 81v7m-4-3h8" />
      </InkObject>
    </Reveal>
    <Draw d="m64 291 265 3m-241 0-6 44m221-44 8 46" start={50} duration={700} length={370} />
    <Reveal name="sleeper" bounds={[51, 161, 152, 127]} start={130} duration={780}>
      <g data-motion-part="breathing" data-accent-bounce="shirt"><InkObject name="sleeper-body" outline="M123 204q-31-4-47 25l-17 43q35 14 85 7l42-15-18-30-16-22Z" fill={ACCENT} stroke="none"><path d="m92 236-12 25m67-33 11 26" /></InkObject></g>
      <InkObject name="sleeper-forearm" outline="M98 252q11-9 31-9l40 3 11-3q13-2 16 7 1 7-12 10l-55 15q-29 1-31-9Z"><path d="m160 250 14 6m-61 4 19 2" /></InkObject>
      <InkObject name="sleeping-head" outline="M131 186q25-3 37 17l4 14 9 7-10 6q-9 22-28 15-29-9-29-31Z">
        <path d="M119 226q-13-3-15-17-5-31 24-37 24-6 38 12l2 20q-17-1-25-15-1 22-24 24Z" fill="currentColor" stroke="none" /><path d="m148 220q6 6 12 1m0 13 5-1" />
      </InkObject>
    </Reveal>
    <Reveal name="night-laptop" bounds={[168, 202, 170, 108]} start={240} offset={[12, 0]}>
      <InkObject name="night-laptop" outline="m220 209 111 12-19 72-110-12Z">
        <path d="m229 222 87 9-13 48-87-9Z" fill="currentColor" stroke="none" /><Draw data-flow-result="0" d="m242 242 11 11 22-20" start={1150} duration={450} length={48} stroke={SURFACE} /><Draw data-flow-work="" d="m235 260 52 5" start={750} duration={450} length={53} stroke={SURFACE} />
      </InkObject>
      <path d="m202 281-26 10 112 12 24-10Z" fill={SURFACE} />
    </Reveal>
    <g data-motion-part="sleep-one"><Draw d="m199 123-9-7 10-4-9-7" start={600} duration={450} length={35} /></g>
    <g data-motion-part="sleep-two"><Draw d="m202 94 7-4-6-6 8-3" start={850} duration={450} length={28} /></g>
  </MotionFrame>;
}

export function RunHistoryArtwork(props) {
  return <MotionFrame scene="run-history" title="Run History — a living record of completed work" description="Two run records fan into place while the clock assembles. Checks complete in order, clock hands advance, and a small ink reader moves down the finished rows." {...props}>
    <Reveal name="earlier-page" bounds={[110, 93, 174, 202]} start={20} offset={[-12, -10]}>
      <InkObject name="earlier-run" outline="M118 111 263 101 276 277 131 287Z"><Draw d="m150 129 10 9 20-22m20 9 37-3" start={500} duration={550} length={90} /></InkObject>
    </Reveal>
    <Reveal accent name="latest-page" bounds={[86, 155, 173, 177]} start={140} duration={850} offset={[0, 15]}>
      <InkObject name="latest-run" outline="m103 163 147 12-8 149-147-12Z" fill={ACCENT} stroke="none">
        <Draw data-flow-source="" d="m122 187 108 9" start={600} duration={340} length={109} />
        <Draw data-flow-result="0" d="m127 215 10 11 23-20" start={900} duration={300} length={46} />
        <Draw data-flow-result="1" d="m124 248 10 11 23-20" start={1300} duration={300} length={46} />
        <Draw data-flow-result="2" d="m120 285 10 11 23-20" start={1700} duration={300} length={46} />
        <Draw data-flow-work="" d="m172 219 35 3" start={750} duration={300} length={36} />
        <Draw data-flow-work="" d="m170 255 35 3" start={1150} duration={300} length={36} />
        <Draw data-flow-work="" d="m167 295 35 3" start={1550} duration={300} length={36} />
      </InkObject>
    </Reveal>
    <Reveal name="history-clock" bounds={[246, 224, 92, 89]} start={180} offset={[10, 4]}>
      <InkObject name="history-clock" outline="M287 232c41-5 59 52 26 72-34 20-69-17-53-49q8-20 27-23Z">
        <path data-motion-part="history-minute" d="M291 247v22" /><path data-motion-part="history-hour" d="M291 269l15 10" /><path d="m291 241v3m28 26h-4m-24 24v-4m-23-20h4" />
      </InkObject>
    </Reveal>
  </MotionFrame>;
}

export const AUTOMATION_ARTWORK = {
  'message-trigger': MessageTriggerArtwork, 'ticket-to-task': TicketToTaskArtwork,
  'agent-dispatch': AgentDispatchArtwork, 'overnight-run': OvernightRunArtwork,
  'run-history': RunHistoryArtwork,
};
