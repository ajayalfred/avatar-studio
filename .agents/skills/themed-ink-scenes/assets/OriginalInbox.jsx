import React from 'react';
import { InkIllustration } from './InkIllustration.jsx';

// Geometry comes from original-inbox.svg; update both from the same drawing.
export function OriginalInbox(props) {
  return (
    <InkIllustration
      title="A fresh idea arrives"
      description="A curled note drops into an open desk tray, following a looping arrow."
      {...props}
    >
      <g data-part="tray-interior" stroke="currentColor" strokeWidth="var(--illustration-stroke-width, 2.2)" fill="var(--illustration-surface, #ffffff)">
        <path d="M77 224 147 181Q152 178 160 180L318 215 246 262Z" />
        <path d="M147 183 154 237M157 239 301 220" />
      </g>
      <g data-part="arriving-note">
        <path d="M109 108Q111 96 125 94L211 78Q226 75 230 90C239 126 224 185 251 249L153 261C128 214 139 151 109 108Z" fill="var(--illustration-accent, #38a1ff)" />
        <path d="M109 108Q97 115 91 130L128 124" stroke="currentColor" strokeWidth="var(--illustration-stroke-width, 2.2)" />
        <path d="m143 126 57-10m-52 29 43-8m-39 27 51-9" stroke="var(--illustration-surface, #ffffff)" strokeWidth="calc(var(--illustration-stroke-width, 2.2) * 1.3636363636363635px)" />
        <path d="M148 205q5 24 14 36" stroke="currentColor" strokeWidth="var(--illustration-stroke-width, 2.2)" />
      </g>
      <g data-part="tray-front" stroke="currentColor" strokeWidth="var(--illustration-stroke-width, 2.2)" fill="var(--illustration-surface, #ffffff)">
        <path d="m246 261 72-46-5 64q-1 6-7 10l-61 38Z" />
        <path d="m77 224 44 10 9 18 47 11 16-12 53 10-1 66-154-35q-6-2-7-9Z" />
        <path d="M94 282 228 313" />
        <path d="m143 276 38 9-1 10-37-9q-4-1-4-6t4-4Z" fill="currentColor" stroke="none" />
      </g>
      <g data-part="arrival-motion" stroke="currentColor" strokeWidth="calc(var(--illustration-stroke-width, 2.2) * 1.0909090909090908px)">
        <path d="M260 92C305 80 335 103 318 126c-11 15-31 11-31-1 0-14 27-14 29 7q2 17-14 38" />
        <path d="m299 153 2 19 19-7" />
      </g>
      <g data-part="context" stroke="currentColor" strokeWidth="var(--illustration-stroke-width, 2.2)">
        <path d="m92 165-9-8m8 26-16-1M271 323l35 8m-207-9-29-7" />
      </g>
    </InkIllustration>
  );
}
