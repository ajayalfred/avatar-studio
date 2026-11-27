import { ACCENT, SURFACE, InkIllustration, InkObject } from './InkIllustration.jsx';
import { Parcel } from './ScenePrimitives.jsx';

export function ShipmentReady(props) {
  return (
    <InkIllustration scene="shipment-ready" title="A shipment ready to go" description="A checked parcel rests on a small wheeled delivery cart. The accent face and wrapping band identify the shipment, while the carton masks the rear cart rails." {...props}>
      <path d="m95 277-5-112q-1-17 15-20l22-4" />
      <path d="m96 207 157 36m-157-10 158 37" />
      <circle cx="123" cy="310" r="17" fill="currentColor" stroke="none" />
      <circle cx="268" cy="320" r="17" fill="currentColor" stroke="none" />
      <circle cx="123" cy="310" r="6" fill={SURFACE} stroke="none" />
      <circle cx="268" cy="320" r="6" fill={SURFACE} stroke="none" />
      <InkObject name="delivery-cart" outline="m84 270 58-31 162 38-56 34-164-27Z">
        <path d="m84 270 164 27 56-20m-56 20v14" />
      </InkObject>
      <Parcel x={125} y={201} scale={1.55} name="shipment-parcel" accent ribbon label />
      <path d="m137 115 31 5m-23 11 24 4m119 89 23 6m-22 10 31 6m-35 10 22 6M79 340l211 7" />
    </InkIllustration>
  );
}

export function MilestoneReached(props) {
  return (
    <InkIllustration scene="milestone-reached" title="Reaching a milestone" description="A strong accent flag rises above three ascending stone steps. An ink route climbs the steps toward the summit, making the achieved milestone clear without text." {...props}>
      <InkObject name="low-step" outline="m67 280 49-28 56 13v49l-49 27-56-14Z">
        <path d="m67 280 56 14 49-29m-49 29v47" />
      </InkObject>
      <InkObject name="middle-step" outline="m146 240 48-27 56 14v66l-48 28-56-14Z">
        <path d="m146 240 56 14 48-27m-48 27v67" />
      </InkObject>
      <InkObject name="summit-step" outline="m223 196 47-26 55 14v86l-47 29-55-15Z">
        <path d="m223 196 55 15 47-27m-47 27v88" />
      </InkObject>
      <path d="m271 193 1-119" />
      <InkObject name="milestone-flag" outline="M273 77c25-18 48 18 71 0l-2 64c-26 15-46-18-70-2Z" fill={ACCENT} stroke="none">
        <path d="m286 108 10 10 22-23" />
      </InkObject>
      <path d="m89 275 11-7m67-35 11-6m63-38 10-6M57 347l63 9m166-26 45-17M247 93l-11-7m15-10-5-13" />
    </InkIllustration>
  );
}

export function ReleaseReady(props) {
  return (
    <InkIllustration scene="release-ready" title="A release ready to ship" description="An open angled laptop displays a large approved release card. A few restrained paper confetti marks celebrate the completed work while keeping the laptop and check as the focus." {...props}>
      <InkObject name="release-screen" outline="m107 96 187 22q9 1 8 11l-14 143-197-23 7-144q0-10 9-9Z">
        <path d="m112 114 172 20-12 117-171-20Z" fill={ACCENT} stroke="none" />
        <path d="m122 132 145 17m-134 4 29 3" />
      </InkObject>
      <InkObject name="release-card" outline="m156 150 87 10-7 69-87-10Z">
        <path d="m173 190 15 16 30-33m-47 33 47 5" />
      </InkObject>
      <InkObject name="laptop-base" outline="m91 249 197 23 36 40-216-25-54-25Z">
        <path d="m104 260 168 20 17 19-169-19Zm-4 26 198 23m-131-19 44 5-2 6-43-5Z" />
      </InkObject>
      <path d="m75 116-7-14m253 32 13-8m-21 48 18 1m-242 155 53 7m162 8 34-4" />
      <path d="m56 170 12-7 7 12-12 7Zm254-85 11 7-7 11-11-7Z" fill={ACCENT} stroke="none" />
    </InkIllustration>
  );
}
