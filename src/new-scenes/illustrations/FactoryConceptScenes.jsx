import { ACCENT, SURFACE, InkIllustration, InkObject, strokeWeight } from './InkIllustration.jsx';

export function DivideTheTask(props) {
  return <InkIllustration backdrop scene="divide-the-task" title="Divide the task" description="A folded issue brief with a header and one requirement block branches into two constructed contribution sheets. Each sheet has its own code section, and both ink routes meet the actual paper edges." {...props}>
    <path d="M198 189h34q16 0 16-17v-52h22m-72 98h34q16 0 16 17v59h22" />
    <path d="m260 113 10 7-10 7m0 160 10 7-10 7" />
    <InkObject name="brief-page-edge" outline="m73 136 128-13 15 151-128 14Z" />
    <InkObject name="parent-task" outline="m67 127 104-11 27 24 12 125-128 14Z" fill={ACCENT} stroke="none">
      <path d="m171 116 3 27 24-3Z" fill={SURFACE} />
      <circle cx="100" cy="161" r="7" fill="currentColor" stroke="none" />
      <path d="m118 159 38-4m-64 35 79-8" />
      <path d="m97 214 69-7m-67 25 53-5" strokeWidth={strokeWeight(2.8)} />
    </InkObject>
    <InkObject name="first-code-task" outline="M270 80l56 3 16 17v54l-72-4Z">
      <path d="m326 83 1 17h15M278 105l55 3m-52 18 17 1m-13 11 35 2" />
    </InkObject>
    <InkObject name="second-code-task" outline="m270 263 57-3 16 15v54l-73 4Z">
      <path d="m327 260 1 16 15-1m-65 12 55-3m-50 17 30-2m-25 14 41-2" />
    </InkObject>
  </InkIllustration>;
}

export function SharedCodebase(props) {
  return <InkIllustration backdrop scene="shared-codebase" title="One shared codebase" description="Two folded code files descend into the same shallow repository filecase. Its coherent opening, opaque front lip, attached return wall and index slot make the shared physical container clear." {...props}>
    <InkObject name="repository-back" outline="m107 178 204-23 23 122-204 23Z" />
    <InkObject name="repository-floor" outline="m105 324 25-24 204-23-25 24Z" />
    <InkObject name="contribution-one" outline="m122 91 54-9 21 17 17 123-72 11Z">
      <path d="m176 82 3 20 18-3m-62 22 52-8m-47 26 16-3m-13 16 38-6m-24 20 29-4" />
    </InkObject>
    <InkObject name="contribution-two" outline="m222 102 55 8 17 21-16 101-74-11Z">
      <path d="m277 110-3 19 20 2m-63 11 50 7m-48 10 17 3m-20 10 39 6" />
    </InkObject>
    <InkObject name="repository-return" outline="m286 179 25-24 23 122-25 24Z" />
    <InkObject name="repository-front" outline="m82 202 204-23 23 122-204 23Z" fill={ACCENT} stroke="none">
      <path d="m82 202 204-23m-187 37 190-21" />
      <path d="m170 253 63-7 3 20-63 7Z" fill={SURFACE} />
      <path d="m183 261 39-4" />
    </InkObject>
  </InkIllustration>;
}

function CodeTerminal({ name, accent = false, children, ...props }) {
  return <g {...props}>
    <InkObject name={`${name}-shell`} outline="M0 0 8-6 120 12v93l-8 6L0 93Z">
      <path d="M0 0 112 18l8-6m-8 6v93" />
    </InkObject>
    <InkObject name={name} outline="M8 12 104 27v72L8 84Z" fill={accent ? ACCENT : SURFACE} stroke={accent ? 'none' : 'currentColor'}>
      <path d="m17 31 78 12" />
      {children}
    </InkObject>
    <InkObject name={`${name}-base`} outline="m0 93 112 18-24 31-112-18v-6Z">
      <path d="m0 93-24 25 112 18 24-25m-24 25v6M0 108l77 12m-52 1 28 4-6 6-28-5Z" />
    </InkObject>
  </g>;
}

export function SeparateWorkspaces(props) {
  return <InkIllustration backdrop scene="separate-workspaces" title="Separate workspaces" description="Two open coding terminals sit apart, each with its own bounded screen and shallow keyboard base. Separate large code blocks establish independent working environments without a shared enclosure or connecting cable." {...props}>
    <CodeTerminal name="workspace-two" transform="translate(229 89) rotate(5)">
      <path d="m41 46-11 10 11 14m26-20 11 14-11 10m-37 4 19 3m7 1 26 4" />
    </CodeTerminal>
    <CodeTerminal name="workspace-one" accent transform="translate(75 157) rotate(-6)">
      <path d="m40 46-11 10 11 14m26-20 11 14-11 10m-36 4 15 3m8 0 31 5" />
    </CodeTerminal>
  </InkIllustration>;
}

export function ResumeHere(props) {
  return <InkIllustration backdrop scene="resume-here" title="Resume here" description="An open engineering notebook keeps completed code and a check on its left page. A fitted accent bookmark saves the next working position beside the gutter, while a new code block and live cursor wait on the right page." {...props}>
    <InkObject name="notebook-page-block" outline="M78 139q58-9 118 24 58-37 119-31l18 146q-65 1-126 32-68-30-141-23Z" />
    <InkObject name="completed-notebook-page" outline="M78 139q58-9 118 24l11 139q-68-30-141-23Z">
      <path d="m98 180 54 12m-54 11 46 10m-33 15 38 8" />
      <path d="m112 253 14 16 28-27" strokeWidth={strokeWeight(3)} />
    </InkObject>
    <InkObject name="next-notebook-page" outline="M196 163q58-37 119-31l18 138q-65 1-126 32Z">
      <path d="M264 165q18-6 34-6m-25 30-12 17 16 8m25-32 15 8-11 18m-43 39 32-10m2-5 2 13" />
    </InkObject>
    <InkObject name="saved-position-bookmark" outline="m220 152 30-11 8 137-17-10-17 20Z" fill={ACCENT} stroke="none" />
  </InkIllustration>;
}

export function ChooseAnApproach(props) {
  return <InkIllustration backdrop scene="choose-an-approach" title="Choose one approach" description="Three constructed implementation sheets compare a sidebar layout, stacked modules and a split view. One accent proposal is pulled forward; the alternatives remain separate, without a success seal or merge." {...props}>
    <g transform="translate(68 151) rotate(-13)">
      <InkObject name="approach-one-edge" outline="M0 0h127v113H0Z" />
      <InkObject name="approach-one" outline="M0 0h120v106H0Z">
        <path d="M10 23h101m-98 13h22v57H13Zm33 1h54v27H46Zm0 41h42m-42 14h30" />
      </InkObject>
    </g>
    <g transform="translate(173 87) rotate(10)">
      <InkObject name="approach-two-edge" outline="M0 0h124v117H0Z" />
      <InkObject name="approach-two" outline="M0 0h117v110H0Z">
        <path d="M10 23h97M13 36h91v24H13Zm0 38h91v23H13Z" />
      </InkObject>
    </g>
    <g transform="translate(181 222) rotate(-6)">
      <InkObject name="selected-approach-edge" outline="M0 0h162v108H0Z" />
      <InkObject name="selected-approach" outline="M0 0h155v101H0Z" fill={ACCENT} stroke="none">
        <path d="M10 22h135" />
        <path d="M12 34h51v53H12Zm62 0h69v53H74Z" fill={SURFACE} />
        <path d="M21 43h33v26H21Z" fill="currentColor" stroke="none" />
        <path d="M83 48h48m-48 13h35m-35 13h24M21 78h25" />
      </InkObject>
    </g>
  </InkIllustration>;
}

export function ShowTheWorkingResult(props) {
  return <InkIllustration backdrop scene="show-the-working-result" title="Show the working result" description="A shallow running-app window turns the selected split-view implementation into a concrete result. Its broad preview and content regions match the chosen design; one attached source-change tag pairs the result with its edit." {...props}>
    <g transform="matrix(1 .073 -.081 1 134 110)">
      <InkObject name="result-frame-edge" outline="M0 0 8-7h207v135l-8 7H0Z">
        <path d="M207 0l8-7m-8 7v135" />
      </InkObject>
      <InkObject name="working-result" outline="M0 0h207v135H0Z" fill={ACCENT}>
        <path d="M0 25h207m-193-12h6m7 0h6m7 0h66" />
        <path d="m181 8 12 6-12 5Z" fill="currentColor" stroke="none" />
        <path d="M12 35h67v83H12Zm79 0h104v83H91Z" fill={SURFACE} />
        <path d="M23 46h45v45H23Z" fill="currentColor" stroke="none" />
        <path d="M23 104h32m49-51h77m-77 17h56m-56 18h39" />
        <path d="M104 100h51v8h-51Z" fill={ACCENT} stroke="none" />
      </InkObject>
    </g>
    <InkObject name="result-code-tag" outline="m117 247 32 30-19 59-63-21 20-61Z">
      <path d="m92 284 39 13m-36-18 19 19m-28 2 37 12" />
    </InkObject>
    <path d="M136 237c-35-14-37 20-19 31" />
    <circle cx="136" cy="237" r="3" fill={SURFACE} />
    <circle cx="117" cy="268" r="4" fill={SURFACE} />
  </InkIllustration>;
}
