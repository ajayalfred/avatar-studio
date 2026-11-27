import { ACCENT, SURFACE, InkIllustration, InkObject } from './InkIllustration.jsx';

/** A little open archive, with a large loose folder brought to the foreground. */
export function DocumentLibrary(props) {
  return (
    <InkIllustration
      scene="document-library"
      title="A document library"
      description="An open shelf holds upright files, leaning binders, and stacked papers. An oversized accent folder in front makes the archive easy to recognize."
      {...props}
    >
      <path d="m90 289-1 23m171-3 1 22m37-41v20" />
      <InkObject name="shelf" outline="m81 113 41-24 187 23v171l-40 27L81 287Z">
        <path d="m81 113 188 23 40-24m-40 24v174" />
        <path d="m94 129 161 20v62L94 191Zm0 75 161 20v70L94 274Z" fill={SURFACE} />
        <path d="m94 191 20-13 141 17m-141-17v-46M94 274l20-13 141 18m-141-18v-54" />
        <g data-part="upper-files">
        <path d="m102 149 15 2v41l-15-2Zm18-9 20 2v53l-20-3Z" fill={ACCENT} stroke="none" />
        <path d="m145 151 17 2v45l-17-2Z" fill={SURFACE} />
        <path d="m168 144 13-3 19 57-14 4Z" fill="currentColor" stroke="none" />
        <path d="m199 155 17 2v48l-17-2Zm20-5 19 3v55l-19-2Z" fill={SURFACE} />
        <path d="m125 152 9 1m-9 6 9 1m16 21 7 1m48-11 5 1m15 4 7 1" />
        <path d="m108 180 3 1m115 19 5 1" stroke={SURFACE} />
        </g>
        <InkObject name="paper-stack" outline="m104 251 25-15 51 7v13l-25 14-51-7Z">
          <path d="m104 251 51 6 25-14m-25 14v13m-50-14 50 7 25-14" />
        </InkObject>
        <path d="m112 236 41 5 22-12-42-5Z" fill={SURFACE} />
        <path d="m190 234 12 1v50l-12-1Z" fill="currentColor" stroke="none" />
        <path d="m94 274 161 20v6L94 280Zm0-83 161 20v6L94 197Z" fill={SURFACE} />
      </InkObject>
      <InkObject name="folder-back" outline="m222 203 25-4 10-15 49-7q7-1 8 7l6 114-93 14Z">
        <path d="m245 202 47-7 4 66-48 8Z" fill={SURFACE} />
        <path d="m254 213 27-4m-26 13 23-3" />
      </InkObject>
      <InkObject name="folder-front" outline="m213 230 101-16q10-1 12 8l13 79-110 17-23-77q-3-9 7-11Z" fill={ACCENT} stroke="none">
        <path d="m224 244 9 40" />
        <path d="m254 250 48-7-1 18-42 6Z" fill={SURFACE} stroke="none" />
        <path d="m262 254 29-4" />
      </InkObject>
      <path d="m63 316 53 7m26 3 48 6m123-10 30-5" />
    </InkIllustration>
  );
}
