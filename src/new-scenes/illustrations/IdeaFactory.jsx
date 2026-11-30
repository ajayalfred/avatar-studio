import { FactoryCloud, FactoryGear, FactoryPiston, FactoryStatus } from './FactoryMechanics.jsx';
import { FactoryBelt } from './FactoryProductionScenes.jsx';
import { ACCENT, SURFACE, InkIllustration, InkObject } from './InkIllustration.jsx';

/** A three-quarter factory: a lightbulb goes in, a finished parcel comes out. */
export function IdeaFactory({ mechanical = false, ...props }) {
  const beltForm = { x: 118, y: 284 };
  return (
    <InkIllustration backdrop backdropFrameScale={mechanical ? .92 / 1.15 : 1}
      scene="idea-factory"
      title="A factory processing ideas"
      description="A bright idea travels into a small factory. An open hopper, one chimney, and an outgoing checked parcel tell the story of turning ideas into finished work."
      {...props}
    >
      <g transform={mechanical ? 'translate(0 -24)' : undefined}>
      {mechanical ? <FactoryCloud x={248} y={126} scale={.85} /> : <path d="M243 93c-14-18 17-14 7-32" />}
      <InkObject name="chimney" outline={mechanical ? 'm234 140 9-5 21 5 1 40-9 5-21-3Z' : 'm234 116 9-5 21 5 1 64-9 5-21-3Z'}>
        <path d={mechanical ? 'm234 140 21 5 9-5m-9 5 1 40' : 'm234 116 21 5 9-5m-9 5 1 64'} />
      </InkObject>
      </g>
      <g data-part="intake" stroke="currentColor">
        {mechanical ? <FactoryBelt form={beltForm} name="input-belt" start={-83} end={12} /> : <>
        <path d="m63 270v28m58-58v28" />
        <InkObject name="intake-belt" outline="m43 258 90-45 20 5-1 9-87 47-20-6Z" stroke="currentColor">
          <path d="m43 258 21 7 89-47m-89 47 1 9" stroke="currentColor" />
        </InkObject>
        </>}
      </g>
      <g data-part="idea">
        <path d="M56 178c-1-23 33-30 43-10 7 16-9 22-9 34l-21 4c-2-12-12-15-13-28Z" fill={ACCENT} stroke="none" />
        <path d="m69 208 21-4m-19 11 17-3m-13 8 10-2m-7-16-2-23m-5 2 5 6 6-9M48 162l-8-4m23-13-2-9m34 15 8-7" />
      </g>
      <InkObject name="factory" outline={mechanical ? 'm118 186 75-42 99 21v98l-75 43-99-22Z' : 'm118 210 75-42 99 21v74l-75 43-99-22Z'}>
        <path d={mechanical ? 'm118 186 99 22v98l-99-22Z' : 'm118 210 99 22v74l-99-22Z'} fill={SURFACE} stroke="none" />
        <path d={mechanical ? 'm118 186 99 22 75-43m-75 43v98' : 'm118 210 99 22 75-43m-75 43v74'} />
        {mechanical ? <g transform={`matrix(1 ${22 / 99} 0 1 118 284)`}><FactoryGear x={30} y={-47} /><FactoryStatus x={60} y={-49} /></g> : <path d="m135 237 21 5v21l-21-5Zm40 9 23 5v21l-23-5Z" fill={SURFACE} />}
        <path data-production-door={mechanical ? '' : undefined} d={mechanical ? 'm246 289-1-61q0-10 9-15l14-8q9-5 9 5v61Z' : 'm246 289-1-37q0-10 9-15l14-8q9-5 9 5v37Z'} fill="currentColor" stroke="none" />
      </InkObject>
      <g transform={mechanical ? 'translate(0 -24)' : undefined}>
      <InkObject name="hopper" outline="m142 167 18-10 32 7-9 26-16 9-15-3Z">
        <path d="m142 167 32 7 18-10m-18 10-7 25" />
        <path d="m150 167 12-6 21 4-11 6Z" fill="currentColor" stroke="none" />
      </InkObject>
      {mechanical && <>
        <FactoryPiston x={202} y={215} raised={10} name="first-roof-piston" />
        <FactoryPiston x={225} y={221} raised={22} name="second-roof-piston" />
      </>}
      </g>
      <g data-part="dispatch" stroke="currentColor">
        {mechanical ? <FactoryBelt form={beltForm} name="output-belt" start={97} end={189} front={45} back={90} /> : <>
        <path d="m273 287v29m64-44v29" />
        <InkObject name="output-belt" outline="m253 276 51-29 52 12v8l-51 31-51-13Z" stroke="currentColor">
          <path d="m253 276 51 14 52-31m-52 31 1 8" stroke="currentColor" />
        </InkObject>
        </>}
      </g>
      <InkObject name="parcel" transform={mechanical ? 'translate(0 17.5)' : undefined} data-load-base-x="299" data-load-base-y={mechanical ? 292.5 : 275} data-load-height="39" outline="m298 249 21-13 22 5 1 26-22 13-21-5Z">
        <path d="m298 249 21 5 22-13m-22 13 1 26" />
        <path d="m304 263 5 6 7-11" stroke="currentColor" />
      </InkObject>
    </InkIllustration>
  );
}

/** Static production edition; the approved animation study retains its original props. */
export function DetailedIdeaFactory(props) {
  return <IdeaFactory {...props} mechanical />;
}
