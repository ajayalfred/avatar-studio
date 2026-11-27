import { ACCENT, SURFACE, InkIllustration, InkObject } from './InkIllustration.jsx';

export function DocumentSearch(props) {
  return (
    <InkIllustration scene="document-search" title="Finding the right document" description="A large accent magnifying glass rests over a staggered stack of papers. Its clean inset lens isolates a matching line while its opaque rim hides the page details behind it." {...props}>
      <InkObject name="search-back-page" outline="m105 104 113-21 32 171-113 21Z">
        <path d="m123 124 76-14m-72 31 63-12m-59 29 76-14" />
      </InkObject>
      <InkObject name="search-front-page" outline="m83 132 125 5-7 167-125-5Z">
        <path d="m102 158 82 3m-83 15 66 2m-67 17 82 3m-82 16 55 2m-56 16 81 3m-82 16 61 2" />
      </InkObject>
      <path d="m265 240 56 67q7 9-2 16t-17-3l-56-66Z" fill="currentColor" stroke="none" />
      <InkObject name="search-lens" outline="M226 132c75-1 85 108 16 123-76 15-105-98-31-120q7-2 15-3Z" fill={ACCENT} stroke="none">
        <circle cx="228" cy="194" r="43" fill={SURFACE} />
        <path d="M203 177h45m-45 16h51m-51 17h34" />
        <path d="M201 190h54v9h-54Z" fill="currentColor" stroke="none" />
      </InkObject>
      <path d="m66 320 65 5m137-215 8-12m16 27 14-3" />
    </InkIllustration>
  );
}

export function OpenNotebook(props) {
  return (
    <InkIllustration scene="open-notebook" title="Knowledge in an open notebook" description="An open notebook has two bowed pages joined at one spine. A broad accent page, a fitted bookmark, and a few large ink lines make the shared knowledge easy to read at small sizes." {...props}>
      <path d="m68 292 116 22q14-12 28-8l108-23 4-15-130 20-128-15Z" fill="currentColor" stroke="none" />
      <InkObject name="notebook-left" outline="M77 115q58-8 115 26l2 152q-55-30-129-20Z">
        <path d="M94 147q39-2 78 18m-80 7q42 1 80 19m-83 7q43 1 82 20m-83 6q35 1 62 13" />
      </InkObject>
      <InkObject name="notebook-right" outline="M192 141q57-36 117-31l12 163q-71 0-127 20Z" fill={ACCENT} stroke="none">
        <path d="M211 164q43-25 81-25m-80 49q43-22 82-23m-81 48q41-20 82-22m-81 47q33-15 62-18" />
      </InkObject>
      <path d="M192 142 194 293m-4-153q-8-10-7-18" />
      <path d="m228 282 3 47 13-11 12 6-3-48Z" fill={SURFACE} />
      <path d="m49 315 69 13m175-23 39-11M148 92l-3-13m16 11 5-10" />
    </InkIllustration>
  );
}

export function VersionHistory(props) {
  return (
    <InkIllustration scene="version-history" title="Keeping a document's version history" description="Two earlier pages sit behind a large current document. An inset returning clock and a small accepted change show how the latest version preserves a clear history." {...props}>
      <InkObject name="version-oldest" outline="m70 134 109-35 49 155-110 35Z">
        <path d="m91 154 63-20m-58 36 52-17" />
      </InkObject>
      <InkObject name="version-previous" outline="m121 111 116-5 8 169-116 5Z">
        <path d="m140 137 72-3m-70 20 56-2m-55 20 72-3" />
      </InkObject>
      <InkObject name="current-version" outline="m177 141 111 14 18 167-111-13Z" fill={ACCENT} stroke="none">
        <path d="m197 167 72 9m-70 10 57 7m-54 12 71 9m-68 12 62 7m-59 14 65 7" />
        <path d="m216 277 11 12 23-24" />
      </InkObject>
      <InkObject name="history-clock" outline="M282 79c57-4 62 82 5 86-54 4-62-80-5-86Z">
        <path d="M285 99v23l17 9m-42-24-8-7m2 1 1 13m-1-13 14-1" />
      </InkObject>
      <path d="m65 316 58 10m178 15 31-6" />
    </InkIllustration>
  );
}
