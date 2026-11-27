import { ACCENT, SURFACE, InkIllustration, InkObject } from './InkIllustration.jsx';

export function TeamConversation(props) {
  return (
    <InkIllustration scene="team-conversation" title="A team conversation" description="Two connected human busts turn toward a shared speech bubble. Their necks sit between gently sloping shoulders, while hair anchors and a broad accent bubble keep the scene clear." {...props}>
      <InkObject name="conversation-bubble" outline="M122 68q66-9 136 2 14 1 14 16v58q0 15-16 15h-49l-27 25 4-25h-62q-16 0-16-16V84q0-14 16-16Z" fill={ACCENT} stroke="none">
        <path d="M133 96h109m-109 20h87m-87 20h104" />
      </InkObject>
      <InkObject name="reply-bubble" outline="M264 145h43q13 0 13 13v25q0 13-13 13h-10l9 19-27-19h-15q-13 0-13-13v-25q0-13 13-13Z">
        <path d="M265 162h39m-39 15h25" />
      </InkObject>
      <g data-part="left-speaker">
        <path d="M94 203c-17 1-23 18-18 33l4 34 47-3 12-38-14-27Z" fill="currentColor" stroke="none" />
        <InkObject name="left-speaker-body" outline="M92 265q-22 3-30 21l-10 36 103 1-6-38q-4-16-26-20Z">
          <path d="m74 293-7 28m66-29 8 30" />
        </InkObject>
        <path d="m96 249-1 20q11 15 24 0l-1-21Z" fill={SURFACE} />
        <InkObject name="left-speaker-head" outline="M92 217q15 2 26-9 13 9 12 26l5 8-7 3q-1 17-17 17-21-1-22-23Z">
          <path d="m118 231 1 2m-9 17 12-1" />
        </InkObject>
      </g>
      <g data-part="right-speaker">
        <path d="M251 216q23-12 36 6l9 45-52 1-4-30Z" fill="currentColor" stroke="none" />
        <InkObject name="right-speaker-body" outline="M251 265q-21 1-28 21l-7 36 102 1-11-36q-5-18-28-22Z">
          <path d="m235 294-4 29m62-30 10 30" />
        </InkObject>
        <path d="m252 250 1 19q11 13 25-1l-2-19Z" fill={SURFACE} />
        <InkObject name="right-speaker-head" outline="M253 221q8 14 27 8l1 15q-2 18-19 18-18 0-19-17l-5-5 6-7q0-10 9-12Z">
          <path d="m250 240-1 2m4 11 12 1" />
        </InkObject>
      </g>
      <path d="M42 334h121m45 1h121" />
    </InkIllustration>
  );
}

export function NotificationBell(props) {
  return (
    <InkIllustration scene="notification-bell" title="A useful notification arrives" description="A broad accent desk bell rests on a curved base, with a newly arrived notice above it. The dome and base form a grounded object while restrained action marks suggest its ring." {...props}>
      <path d="M101 270q93-20 188 0l12 19q-100 30-214 0Z" fill="currentColor" stroke="none" />
      <path d="M112 276q86-13 168 1" stroke={SURFACE} />
      <path d="M178 137h33l-3 19-26 1Z" fill={SURFACE} />
      <InkObject name="notification-dome" outline="M118 264q1-105 77-109 77 2 80 109Z" fill={ACCENT} stroke="none">
        <path d="M137 248q1-50 27-67m-26 79 115-1" />
      </InkObject>
      <path d="M186 146v-15m-11-2h39" />
      <InkObject name="new-notice" outline="m229 67 69 15-14 68-69-15Z">
        <circle cx="238" cy="96" r="5" fill="currentColor" stroke="none" />
        <path d="m251 99 29 6m-45 13 41 9" />
      </InkObject>
      <path d="m103 190-16-9m14 35-20-2m207-30 14-12m-7 39 18-3M100 324q93 18 194-1" />
    </InkIllustration>
  );
}

export function OutgoingMail(props) {
  return (
    <InkIllustration scene="outgoing-mail" title="Sending a clear message" description="A single accent letter rises from an open envelope. The rear flap, letter, and opaque front pocket are layered in order, with a continuous ink flight path leading away." {...props}>
      <g transform="rotate(-8 200 210)">
        <InkObject name="envelope-back" outline="M81 204 190 112q10-9 21 1l109 91v109H81Z">
          <path d="m81 204 119 75 120-75" />
        </InkObject>
        <InkObject name="outgoing-letter" outline="m122 116 159 8-5 151-158-8Z" fill={ACCENT} stroke="none">
          <path d="m147 147 107 5m-107 19 89 4m-90 20 107 5m-107 18 71 4" />
        </InkObject>
        <InkObject name="envelope-front" outline="m81 204 119 75 120-75v109H81Z">
          <path d="m81 313 89-54m150 54-89-54" />
        </InkObject>
      </g>
      <path d="M285 112c28-41 75-15 47 7-21 16-34-15-8-23m-1-14 3 14 15-1M56 304l-15 1m42 29 32 9" />
    </InkIllustration>
  );
}
