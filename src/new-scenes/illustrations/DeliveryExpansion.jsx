import { ACCENT, SURFACE, InkIllustration, InkObject } from './InkIllustration.jsx';
import { Parcel } from './ScenePrimitives.jsx';

export function FinishLine(props) {
  return <InkIllustration backdrop scene="finish-line" title="The finished work crosses the line" description="A checked software parcel crosses one broad finish ribbon stretched between two upright posts. One torn ribbon end lifts over the box, giving delivery a single clear moment of arrival." {...props}>
    <path d="M91 129v184m222-160v185" />
    <InkObject name="finish-ribbon-rear" outline="m89 181 222 32v34L89 215Z">
      <path d="m102 187 18 3v25l-18-3Zm36 5 18 3v25l-18-3Zm126 18 18 3v25l-18-3Z" fill="currentColor" stroke="none" />
    </InkObject>
    <Parcel x={141} y={208} scale={1.3} name="finished-parcel" accent label />
    <InkObject name="finish-ribbon-tip" outline="m89 181 90 13 20-16 9 14-13 18 13 17-15 11-20-12-84-11Z">
      <path d="m102 187 18 3v25l-18-3Zm37 5 18 3v25l-18-3Z" fill="currentColor" stroke="none" />
    </InkObject>
    <path d="m235 151 8-18m15 34 17-8" />
  </InkIllustration>;
}

export function ReadyHandoff(props) {
  return <InkIllustration backdrop scene="ready-handoff" title="A finished result is ready for its next owner" description="One approved software folio rests on a broad service counter between two open sides. A large checked tag hangs from its fitted handle, making the handoff tangible and complete without adding people." {...props}>
    <path d="M86 282v51M299 290v42" />
    <InkObject name="handoff-counter" outline="m66 260 90-45 180 40v17l-89 45-181-40Z">
      <path d="m66 260 181 40 89-45m-89 45v17" />
    </InkObject>
    <path d="M173 163v-36q0-11 12-9l38 8q12 3 11 15v34m-48-14v-29l35 8v33" />
    <InkObject name="handoff-folio" outline="m115 149 173 37-8 112-174-38Z" fill={ACCENT} stroke="none">
      <path d="m116 174 170 37m-110-16 35 8v15l-35-8Z" />
    </InkObject>
    <path d="m231 180 31-31" />
    <InkObject name="handoff-tag" outline="m270 129 42 11 10 23-25 24-42-11Z">
      <circle cx="306" cy="159" r="3" />
      <path d="m271 158 9 12 18-17" />
    </InkObject>
  </InkIllustration>;
}

export function ReleaseWindow(props) {
  return <InkIllustration backdrop scene="release-window" title="Open the window and let the release out" description="A large casement window opens into space while one approved code sheet leaves through its opening. The accent shutter is visibly hinged to the frame, with a clear foreground sill and no transparent wall lines." {...props}>
    <InkObject name="release-window-frame" outline="m100 87 176 25v200l-176-25Z">
      <path d="m113 104 150 21v172l-150-21Z" fill="currentColor" stroke="none" />
      <path d="m122 114 132 19v152l-132-19Z" fill={SURFACE} stroke="none" />
    </InkObject>
    <InkObject name="release-shutter" outline="m101 87-45 40v199l45-39Z" fill={ACCENT} stroke="none">
      <path d="m90 108-24 23v167l24-19Zm-20 99 10-6" />
    </InkObject>
    <InkObject name="released-code" outline="m215 167 103-15 17 114-103 15Z">
      <path d="m233 193-9 11 12 9m71-30 12 8-9 12m-43-28-8 39m-13 20 13 11 24-28" />
    </InkObject>
    <InkObject name="window-sill" outline="m91 286 190 27 13 14-201-28-16-11Z" />
    <path d="m320 128 12-11m-3 26 19-3" />
  </InkIllustration>;
}

export function SignedSent(props) {
  return <InkIllustration backdrop scene="signed-sent" title="Sign off and send the finished work" description="An oversized fountain pen signs one clean delivery sheet above a checked envelope. The accent barrel, distinct nib, and ink signature connect approval to sending without repeated pages or badges." {...props}>
    <InkObject name="sent-envelope" outline="m74 218 204 32-15 86-204-32Z">
      <path d="m74 218 91 77 113-45m-219 54 72-41m132 73-64-63" />
    </InkObject>
    <InkObject name="signed-sheet" outline="m117 127 139 18-15 142-139-18Z">
      <path d="m137 158 94 12m-97 9 72 9m-73 50q15-25 15-4-1 15 11-2 8-11 12 3 6 11 25-3q8 2 7 15" />
    </InkObject>
    <InkObject name="signature-pen" outline="m284 87 20 10-81 137-20 13 3-25Z" fill={ACCENT} stroke="none">
      <path d="m273 107 21 10m-79 90 17 10m-26 5 17 12-20 13Z" fill={SURFACE} />
      <path d="m203 247 16-20" />
    </InkObject>
    <path d="m182 302 9 11 20-22" />
  </InkIllustration>;
}

export function SoftLanding(props) {
  return <InkIllustration backdrop scene="soft-landing" title="Bring the release in for a safe landing" description="One completed software parcel descends beneath a broad blue parachute. Four taut suspension lines meet its upper corners, while the checked label identifies a ready result arriving safely." {...props}>
    <path d="M79 171 165 266M131 157 203 243.2M327 177 248.6 255.55" />
    <InkObject name="delivery-canopy" outline="M64 176q24-99 138-102 113 8 139 108-29-15-54 6-27-23-54-2-28-24-56-4-31-21-57 1-31-20-56-7Z" fill={ACCENT} stroke="none">
      <path d="M202 74q-61 30-82 109m82-109q-18 44-25 108m25-108q25 41 31 112m-31-112q65 28 85 114" />
    </InkObject>
    <Parcel x={165} y={266} scale={.95} name="landed-release" label />
    <path d="M269 177.6 210.6 278.4" />
  </InkIllustration>;
}

export function LiveBeacon(props) {
  return <InkIllustration backdrop scene="live-beacon" title="The release is live" description="A small signal mast rises from one approved software module. Two generous broadcasting arcs make the live result visible, while the accent module and simple code face keep the story grounded in delivery." {...props}>
    <InkObject name="live-module" outline="m109 244 70-39 111 24v70l-71 40-110-25Z">
      <path d="m109 244 110 24v71l-110-25Z" fill={ACCENT} stroke="none" />
      <path d="m109 244 110 24 71-39m-71 39v71m-84-59-9 7 9 11m47-1 10 10-10 6m-25-38-8 32m92-6 9 10 16-24" />
    </InkObject>
    <path d="M206 244V126m-25 118 25-51 25 57m-40-33 33 7" />
    <circle cx="206" cy="119" r="10" fill="currentColor" stroke="none" />
    <path d="M175 91q-29 29 0 58m-23-79q-51 50 0 100m85-79q29 29 0 58m23-79q51 50 0 100" />
  </InkIllustration>;
}
