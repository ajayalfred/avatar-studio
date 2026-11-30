import { FACTORY_FORMS, factoryPoint, factoryRoofHeight } from './factory-production-geometry.js';
import { FactoryCloud, FactoryGear, FactoryPiston, FactoryStatus } from './FactoryMechanics.jsx';
import { ACCENT, SURFACE, InkIllustration, InkObject } from './InkIllustration.jsx';

// One projection keeps belt tops, wall openings and the feet of every load fitted.
// z is height above the factory floor, rather than an arbitrary drawing offset.
const point = p => p.map(n => +n.toFixed(2)).join(' ');
const polygon = points => `M${points.map(point).join('L')}Z`;
const route = points => `M${points.map(point).join('L')}`;

export function FactoryBelt({ form, name, start, end, back = 50, front = 18 }) {
  const P = (u, v, z = 8) => factoryPoint(form, u, v, z);
  return <g data-production-part={name}>
    <path d={[[start + 12, front], [end - 10, back]].map(([u, v]) => route([P(u, v, 2), P(u, v, -24)])).join('')} />
    <InkObject name={name} outline={polygon([P(start, front), P(start, back), P(end, back), P(end, front), P(end, front, 2), P(start, front, 2)])}>
      <path d={route([P(start, front), P(end, front), P(end, back)]) + route([P(end, front), P(end, front, 2)])} />
    </InkObject>
  </g>;
}

function FactoryBuilding({ form, variant }) {
  const { width: w, depth: d, height: h, doorHeight } = form;
  const P = (u, v, z) => factoryPoint(form, u, v, z);
  const peaks = [[0, h], [w, h]];
  const front = [...peaks.map(([u, z]) => P(u, 0, z)), P(w, 0, 0), P(0, 0, 0)];
  const side = [P(w, 0, h), P(w, d, h), P(w, d, 0), P(w, 0, 0)];
  const door = [P(w, 20, 0), P(w, 20, doorHeight), P(w, 57, doorHeight), P(w, 57, 0)];
  return <g data-production-building={variant}>
    {variant !== 'hall' && <g>
      <FactoryCloud x={P(w - 21, d - 12, h + 37)[0]} y={P(w - 21, d - 12, h + 37)[1] - 5} scale={.72} />
      <InkObject name="factory-chimney" outline={polygon([P(w - 26, d - 19, h), P(w - 26, d - 19, h + 36), P(w - 26, d - 4, h + 36), P(w - 16, d - 4, h + 36), P(w - 16, d - 4, h)])}>
        <path d={route([P(w - 26, d - 19, h + 36), P(w - 16, d - 19, h + 36), P(w - 16, d - 4, h + 36)]) + route([P(w - 16, d - 19, h + 36), P(w - 16, d - 19, h)])} />
      </InkObject>
    </g>}
    <InkObject name="factory-return-wall" outline={polygon(side)}>
      <path data-production-door="" d={polygon(door)} fill="currentColor" stroke="none" />
    </InkObject>
    <InkObject name="factory-front-wall" outline={polygon(front)}>
      <g transform={`matrix(1 .22 0 1 ${point(P(0, 0, 0))})`}>
        <FactoryGear x={30} y={-52} />
        <FactoryStatus x={60} y={-55} />
      </g>
    </InkObject>
    {peaks.slice(0, -1).map(([u, z], i) => <InkObject key={i} name={`factory-roof-${i}`} outline={polygon([P(u, 0, z), P(u, d, z), P(peaks[i + 1][0], d, peaks[i + 1][1]), P(peaks[i + 1][0], 0, peaks[i + 1][1])])} />)}
    {(variant === 'house' ? [[60, 25], [84, 25]] : variant === 'works' ? [[36, 32], [66, 32]] : [[68, 30], [94, 30]]).map(([u, v], i) => <FactoryPiston key={i} x={P(u, v, factoryRoofHeight(form, u, variant))[0]} y={P(u, v, factoryRoofHeight(form, u, variant))[1]} raised={i ? 22 : 10} name={i ? 'second-roof-piston' : 'first-roof-piston'} />)}
    {variant === 'hall' && <>
      <InkObject name="hall-chimney" outline={polygon([P(20, 57, h), P(20, 57, h + 30), P(20, 69, h + 30), P(29, 69, h + 30), P(29, 69, h)])}>
        <path d={route([P(20, 57, h + 30), P(29, 57, h + 30), P(29, 69, h + 30)]) + route([P(29, 57, h + 30), P(29, 57, h)])} />
      </InkObject>
      <FactoryCloud x={P(25, 63, h + 31)[0]} y={P(25, 63, h + 31)[1] - 4} scale={.7} />
    </>}
  </g>;
}

// Work faces sit upright along the same u axis as their supporting belt.
function WorkPaper({ name, base, width = 49, height = 56, kind, accent = true }) {
  const [x, y] = base;
  return <g transform={`matrix(1 .22 0 1 ${point([x, y - height])})`} data-production-load={name} data-load-base-x={x} data-load-base-y={y} data-load-height={height}>
    <InkObject name={name} outline={`M0 0H${width - 12}l12 12V${height}H0Z`} fill={accent ? ACCENT : SURFACE}>
      <path d={`M${width - 12} 0v12h12`} />
      {kind === 'brief' && <>
        <circle cx="11" cy="22" r="3" fill="currentColor" stroke="none" />
        <path d={`M20 22h${width - 28}M10 35h${width - 20}m${-(width - 20)} 10h${width - 27}`} />
      </>}
      {kind === 'code' && <path d={`m15 21-7 7 7 7m16-14 7 7-7 7M10 45h${width - 20}`} />}
      {kind === 'bug' && <>
        <path d="m15 21-7 7 7 7m16-14 7 7-7 7M10 45h11m8 0h10m-15-7v7" />
        <circle cx="24" cy="50" r=".9" fill="currentColor" stroke="none" />
      </>}
      {kind === 'fixed' && <>
        <path d="m15 18-7 7 7 7m16-14 7 7-7 7M9 42h11m5 0 6 6 11-14" />
      </>}
      {kind === 'data' && <path d={`M8 21h${width - 16}v25H8Zm0 8h${width - 16}M22 21v25m10-25v25M8 38h${width - 16}`} />}
      {kind === 'document' && <path d={`M9 23h${width - 18}M9 33h${width - 23}M9 43h${width - 18}`} />}
      {kind === 'answer' && <>
        <path d={`M9 22h${width - 20}M9 32h${width - 18}M9 42h${width - 25}`} />
        <path d={`M${width - 15} ${height - 10}l4 4 7-9`} />
      </>}
      {kind === 'source' && <path d="m8 12-4 4 4 4m7-8 4 4-4 4" />}
    </InkObject>
  </g>;
}

function AppSurface({ name, base, wireframe = false, feature = false }) {
  const [x, y] = base, width = 58, height = 51;
  return <g transform={`matrix(1 .22 0 1 ${point([x, y - height])})`} data-production-load={name} data-load-base-x={x} data-load-base-y={y} data-load-height={height}>
    <InkObject name={name} outline={`M0 0h${width}v${height}H0Z`} fill={ACCENT}>
      <path d={`M0 11h${width}M7 6h2m5 0h2m5 0h12`} />
      <path d="M7 18h14v25H7Zm21 0h23v25H28Z" fill={wireframe ? 'none' : SURFACE} />
      {wireframe ? <path d="m7 18 14 25m0-25L7 43m21-25 23 25m0-25L28 43" /> : <>
        <path d="M33 24h13m-13 7h10m-10 6h7" />
        {feature ? <path d="m10 30 3 4 6-9" /> : <path d="M11 23h6v9h-6Z" fill="currentColor" stroke="none" />}
      </>}
    </InkObject>
  </g>;
}

function Report({ base }) {
  const [x, y] = base;
  return <g transform={`matrix(1 .22 0 1 ${point([x, y - 62])})`} data-production-load="finished-report" data-load-base-x={x} data-load-base-y={y} data-load-height="62">
    <InkObject name="report-page-block" outline="M-3 3h52v61H-3Z" />
    <InkObject name="finished-report" outline="M0 0h49v61H0Z" fill={ACCENT}>
      <path d="M8 12h32M9 48h32M12 43V33h6v10m5 0V25h6v18m5 0V20h6v23" />
    </InkObject>
  </g>;
}

function SoftwareParcel({ base }) {
  const [x, y] = base;
  return <g data-production-load="tested-build" data-load-base-x={x} data-load-base-y={y} data-load-height="48">
    <InkObject name="tested-build" outline={polygon([[x, y], [x, y - 36], [x + 20, y - 48], [x + 48, y - 42], [x + 48, y - 6], [x + 28, y + 6]])} fill={ACCENT}>
      <path d={`M${x} ${y - 36}l28 6 20-12m-20 12v36m-20-24 6 7 10-13`} />
    </InkObject>
  </g>;
}

function ProductionScene({ id, title, description, variant = 'house', input, output, multiple = false, ...props }) {
  const form = FACTORY_FORMS[variant], P = (u, v, z = 8) => factoryPoint(form, u, v, z);
  const inputBase = P(-66, 24), outputBase = P(form.width + 36, 26);
  return <InkIllustration backdrop backdropFrameScale={.92 / 1.15} scene={id} title={title} description={description} {...props}>
    <g data-production-scene="" data-factory-form={variant}>
      {multiple && <FactoryBelt form={form} name="second-input-belt" start={-110} end={6} front={85} back={110} />}
      {multiple && <WorkPaper name="second-contribution" base={P(-100, 90)} width={42} height={52} kind="code" />}
      <FactoryBelt form={form} name="input-belt" start={-83} end={12} />
      {input === 'documents' || input === 'data' ? <>
        <WorkPaper name="rear-input-sheet" base={[inputBase[0] + 15, inputBase[1] - 12]} width={43} height={58} kind={input === 'data' ? 'data' : 'document'} />
        <WorkPaper name="input-material" base={inputBase} width={44} height={54} kind={input === 'data' ? 'data' : 'document'} />
      </> : input === 'wireframe' ? <AppSurface name="input-material" base={inputBase} wireframe />
        : <WorkPaper name="input-material" base={inputBase} kind={input} />}
      <FactoryBuilding form={form} variant={variant} />
      <FactoryBelt form={form} name="output-belt" start={form.width - 2} end={form.width + 101} front={20} back={57} />
      {output === 'report' ? <Report base={outputBase} />
        : output === 'build' ? <SoftwareParcel base={outputBase} />
          : output === 'answer' ? <>
            <WorkPaper name="answer-source-tab" base={[outputBase[0] + 41, outputBase[1] - 4]} width={25} height={30} kind="source" accent={false} />
            <WorkPaper name="finished-answer" base={outputBase} height={62} kind="answer" />
          </> : output === 'fixed' ? <WorkPaper name="repaired-code" base={outputBase} height={60} kind="fixed" />
            : <AppSurface name="finished-application" base={outputBase} feature={output === 'feature'} />}
    </g>
  </InkIllustration>;
}

export function BriefToFeature(props) {
  return <ProductionScene id="brief-to-feature" title="Feature brief to working feature" description="A folded accent requirements brief enters a tall flat-roof build house on a side belt. A completed accent application with a working feature emerges from its dispatch doorway." input="brief" output="feature" {...props} />;
}
export function BugsToFix(props) {
  return <ProductionScene id="bugs-to-fix" title="Bug reports to repaired code" description="A broken-code issue enters one end of a low transformation factory. A repaired accent code sheet with an ink verification check emerges at the other end." variant="works" input="bug" output="fixed" {...props} />;
}
export function DataToReport(props) {
  return <ProductionScene id="data-to-report" title="Raw data to finished report" description="Two accent table sheets enter the build house together. A bound accent report with a broad chart emerges on the outgoing belt." input="data" output="report" {...props} />;
}
export function WireframeToInterface(props) {
  return <ProductionScene id="wireframe-to-interface" title="Wireframe to finished interface" description="A rough two-panel wireframe enters a low transformation factory. The same layout emerges as a finished accent application, with navigation and working content." variant="works" input="wireframe" output="interface" {...props} />;
}
export function CodeToBuild(props) {
  return <ProductionScene id="code-to-build" title="Source code to tested build" description="An accent code sheet enters a tall flat-roof assembly hall. Its gear and status lights accompany processing, and a checked accent software parcel emerges through the dispatch doorway." variant="hall" input="code" output="build" {...props} />;
}
export function DocumentsToAnswer(props) {
  return <ProductionScene id="documents-to-answer" title="Documents to clear answer" description="Several accent reference pages enter a build house. One concise accent answer emerges with its small source tab physically attached behind it." input="documents" output="answer" {...props} />;
}
export function ContributionsToRelease(props) {
  return <ProductionScene id="contributions-to-release" title="Contributions to integrated release" description="Two accent code contributions arrive on separate side belts at a tall flat-roof assembly hall. One integrated accent application emerges from its shared dispatch doorway." variant="hall" input="code" output="interface" multiple {...props} />;
}
