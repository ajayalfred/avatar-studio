import { ACCENT, SURFACE, InkIllustration, InkObject } from './InkIllustration.jsx';
import { Parcel } from './ScenePrimitives.jsx';

export function RoboticAssembly(props) {
  return (
    <InkIllustration scene="robotic-assembly" title="A robotic assembly line" description="A jointed industrial arm holds a blue component between two contacting gripper jaws. It is lowering the held part toward a carton with a clear placement gap above the conveyor." {...props}>
      <path d="m72 276v41m81-21v28m121-54v37m49-60v40" />
      <InkObject name="assembly-belt" outline="m53 264 191-68 103 26v15l-191 70-103-28Z">
        <path d="m53 264 103 28 191-70m-191 70v15" />
        <path d="m81 259 79 22m-41-34 79 21m-41-34 79 21m-40-35 77 21" />
      </InkObject>
      <InkObject name="robot-base" outline="m78 199 34-17 45 12v33l-35 18-44-12Z">
        <path d="m78 199 44 13 35-18m-35 18v33" />
      </InkObject>
      <InkObject name="robot-upper-arm" outline="m96 196-6-74q0-12 12-16l19-5q12-2 17 10l21 44-26 13-22-37 8 62Z" fill={ACCENT} stroke="none">
        <circle cx="112" cy="120" r="10" fill={SURFACE} />
      </InkObject>
      <InkObject name="robot-forearm" outline="m142 143 70-47q10-6 18 1l12 11q8 9 1 18l-77 49Z">
        <circle cx="221" cy="116" r="10" fill="currentColor" stroke="none" />
        <path d="m166 150 34-23" />
      </InkObject>
      <path d="m225 125 4 11h15l-5-12Z" fill={SURFACE} />
      <InkObject name="gripper-body" outline="M206 132h69v10h-69Z" />
      <Parcel x={198} y={220} scale={0.82} name="assembly-parcel" label />
      <InkObject name="held-component" outline="m216 155 22-12 27 7v23l-23 13-26-8Z" fill={ACCENT} stroke="none">
        <path d="m216 155 26 7 23-12m-23 12v24" />
      </InkObject>
      <InkObject name="left-gripper-jaw" outline="M208 140h8v26h5v10h-13Z" />
      <InkObject name="right-gripper-jaw" outline="M268 140h8v34h-16v-10h8Z" />
      <path d="M69 335l66 8m128-21 50-18" />
    </InkIllustration>
  );
}

export function QualityControl(props) {
  return (
    <InkIllustration scene="quality-control" title="Checking product quality" description="A large mechanical caliper checks a finished parcel on a low inspection table. An accent measuring head and a small approved tag explain the quality checkpoint." {...props}>
      <path d="m93 282.3-5 42m157-10 5 40m78-88 5 49" />
      <InkObject name="inspection-table" outline="m77 264 83-46 168 34v14l-83 48-168-35Z">
        <path d="m77 264 168 35 83-47m-83 47v15" />
      </InkObject>
      <Parcel x={135} y={218} scale={1.1} name="inspection-parcel" label />
      <InkObject name="caliper" outline="M111 132 272 112l2 17-138 17v85h5v14h-18v-97l-10 1Z">
        <path d="m156 135 103-13m-83 10 1 5m16-7 1 5m16-7 1 5m16-7 1 5" />
      </InkObject>
      <InkObject name="measuring-head" outline="M235 116 256 113l4 127-28.2 3.5v-13l14.2-1.8-6-85.7-8 1Z" fill={ACCENT} stroke="none">
        <path d="m240 125 11-1m-9 12 10-1" />
      </InkObject>
      <InkObject name="approved-tag" outline="m294 176 39 9-11 49-40-9Z" fill={ACCENT} stroke="none">
        <path d="m293 204 8 9 18-22" />
      </InkObject>
      <path d="m71 196-13-3m18-14-8-9M69 338l42 10" />
    </InkIllustration>
  );
}

export function PackingStation(props) {
  return (
    <InkIllustration scene="packing-station" title="A parcel packing station" description="A roll on a grounded table bracket feeds one continuous ribbon tangentially onto a parcel's top and down its front. The table supports meet its underside." {...props}>
      <path d="m79 283.3-4 44m174-6 5 35m83-84 4 45" />
      <InkObject name="packing-table" outline="m64 263 88-48 185 40v17l-88 49-185-41Z">
        <path d="m64 263 185 41 88-49m-88 49v17" />
      </InkObject>
      <path d="m272 260 13-11 45 10-13 11Z" fill={SURFACE} />
      <InkObject name="dispenser-stand" outline="m293 164 13 0 18 96-11 5-13-80-14 79-11-4Z" />
      <circle cx="305.7" cy="153.5" r="35" fill={SURFACE} />
      <path d="M265.9 130C249.3 153.5 240.3 185.5 214.024 202.049L225.352 205.117C251.7 188.5 260.7 156.5 277.3 133Z" fill={ACCENT} stroke="none" />
      <circle cx="294.3" cy="150.5" r="35" fill={ACCENT} stroke="none" />
      <circle cx="294.3" cy="150.5" r="16" fill={SURFACE} />
      <Parcel x={147} y={225} scale={1.18} name="wrapped-parcel" ribbon label />
      <path d="m94 252 18-10 35 8-18 10Z" fill={SURFACE} />
      <path d="m110 250 18 4m141-151-7-13m63 22 8-9M88 344l38 8" />
    </InkIllustration>
  );
}
