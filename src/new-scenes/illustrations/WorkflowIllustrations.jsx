import { ACCENT, SURFACE, InkIllustration, InkObject } from './InkIllustration.jsx';

export function WorkflowDecision(props) {
  return (
    <InkIllustration backdrop scene="workflow-decision" title="A workflow choosing its next step" description="One incoming step leads into a large accent decision diamond, which branches into two clear destination cards. Ink routes sit behind the opaque workflow steps." {...props}>
      <path d="M197 126v31m0 74v23q0 13-15 13h-69v19m85-45v13q0 13 16 13h75v19" />
      <path d="m190 146 7 10 7-10m-98 130 7 10 7-10m162 0 7 10 7-10" />
      <InkObject name="decision-input" outline="m162 65 70 4-3 59-70-4Z">
        <path d="m177 84 37 2m-38 12 28 1" />
      </InkObject>
      <InkObject name="decision-diamond" outline="m196 145 60 50-58 51-59-49Z" fill={ACCENT} stroke="none">
        <path d="M185 181q0-13 12-13 15 1 14 12 0 8-12 13l-1 9m0 11v2" />
      </InkObject>
      <InkObject name="decision-left" outline="m69 286 84-3 2 53-84 3Z">
        <path d="m88 308 9 10 18-22m10 18 16-1" />
      </InkObject>
      <InkObject name="decision-right" outline="m247 285 82 4-3 53-82-4Z">
        <path d="m263 310 42 2m-32 11 28 2" />
      </InkObject>
      <path d="m107 230 16-4m151 0 14 5" />
    </InkIllustration>
  );
}

export function ApprovalQueue(props) {
  return (
    <InkIllustration scene="approval-queue" title="An approval moving work forward" description="A broad approval stamp lowers onto a tilted checklist. Earlier pages sit behind the foreground sheet, while a clear checked mark identifies the completed handoff." {...props}>
      <path d="M69 284q-15 18-1 28 12 10 25-2m-12-2 12 2-3 13" />
      <InkObject name="queued-page" outline="m97 156 117-30 39 158-118 30Z">
        <path d="m117 180 65-17m-60 32 55-14m-50 31 69-18" />
      </InkObject>
      <InkObject name="approval-page" outline="m137 152 119 14-20 166-120-14Z">
        <path d="m155 178 72 8m-74 10 57 7m-67 27 10 11 17-20m12 8 49 6m-92 24 10 11 17-20m12 8 49 6m-90 20 80 9" />
      </InkObject>
      <g data-part="stamp" transform="rotate(13 253 135)">
        <path d="M240 131v37h28v-37" fill={SURFACE} />
        <InkObject name="stamp-handle" outline="M233 102q-1-23 21-23 23 0 22 23l-5 34h-33Z" fill={ACCENT} stroke="none" />
        <InkObject name="stamp-base" outline="M217 168q36-7 73 0l4 21h-81Z">
          <path d="M218 181h71" />
        </InkObject>
      </g>
      <path d="m270 231 8 8 17-22m-1-13 9-4m-19-7 2-9" />
    </InkIllustration>
  );
}

export function WorkflowRetry(props) {
  return (
    <InkIllustration scene="workflow-retry" title="A workflow retrying a step" description="Two task cards sit inside one broad returning ink route. The foreground accent step is being retried while a finished first step remains visible behind it." {...props}>
      <path d="M113 127C191 49 325 98 325 201c0 91-108 136-182 81m0 0 8 26m-8-26 28 1M109 276C37 220 67 137 112 127" />
      <InkObject name="retry-previous" outline="m104 139 91-15 13 88-91 16Z">
        <path d="m122 158 53-9m-49 25 11 10 21-27m-28 43 50-8" />
      </InkObject>
      <InkObject name="retry-current" outline="m198 179 91 17-15 87-91-17Z" fill={ACCENT} stroke="none">
        <path d="M219 211c21-14 43 10 28 29-12 15-34 5-33-11m0 0-7 10m7-10 10 6m9 22 24 5" />
      </InkObject>
      <path d="m194 85 2-12m103 49 11-6m-44 189 6 10" />
    </InkIllustration>
  );
}
