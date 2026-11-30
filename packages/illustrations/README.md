# @omnitar/illustrations

Forty-one current editable inline SVG illustrations for React 19, with an `animated` prop on every component. Six Automation and all nine current Agent Factory scenes have motion. Other scenes display their static artwork when `animated` is requested. No Studio CSS, image service, avatar runtime, or animation dependency is needed.

## Build and install from this repository

From a clone of `https://github.com/ajayalfred/avatar-studio`, using Node.js 22+:

```sh
npm ci
npm run pack:illustrations
npm run check:illustrations
git rev-parse HEAD
```

Copy `outputs/omnitar-illustrations-0.4.0.tgz` into the consuming app's `vendor/` folder, then run:

```sh
npm install ./vendor/omnitar-illustrations-0.4.0.tgz
```

Commit that archive, manifest, and lockfile in the consuming app, and record the source commit SHA. Installing the root Git URL installs the Studio project, rather than this package. No registry publication is required. Python is not required to build this illustration package.

## One component, two modes

```tsx
'use client';

import { useState } from 'react';
import { DailyBriefing } from '@omnitar/illustrations/daily-briefing';

export function Briefing() {
  const [animated, setAnimated] = useState(false);
  return <>
    <DailyBriefing
      animated={animated}
      size={320}
      theme="light"
      accent="var(--brand-primary)"
      surface="var(--page-background)"
      backdrop
      aria-label="Your daily briefing"
    />
    <button onClick={() => setAnimated(value => !value)}>Toggle animation</button>
  </>;
}
```

`animated` defaults to `false`. Static mode schedules no animation work. Enabling motion loads that scene's motion module asynchronously; static artwork remains visible while loading. Disabling motion unmounts the controller and releases its RAFs/listeners/observers. Use `onAnimationError` to report a loading failure; static artwork remains available. Re-enabling animation starts its entrance again.

Animated scenes honor reduced motion with a finished still and suspend while offscreen or while the document is hidden. Importing/server-rendering the package does not access the DOM. In Next.js, use it from a client component; the package still produces static SVG during server rendering. Independent React roots should use matching distinct React `identifierPrefix` values.

## Props

| Prop | Default | Purpose |
| --- | --- | --- |
| `animated` | `false` | Select the existing motion version when available. |
| `size` | `320` | Square frame size in pixels, or a CSS size such as `"100%"`. |
| `theme` | `"light"` | Ink, surface, and stroke defaults; accepts `"dark"`. |
| `ink`, `accent`, `surface` | Theme tokens | Override pigments; CSS variables are supported. Set `surface` to the actual host background for correct opaque masks. |
| `strokeWidth` | Light `1.8`, dark `1.0` | Base width; heavier marks scale with it. |
| `backdrop` | `true` | Show/hide the scene's gradient blob. |
| `decorative` | `false` | Hide the SVG from assistive technology. |
| `title`, `description` | Scene text | Accessible SVG title and description. SVG accessibility attributes are also forwarded. |
| `paused` | `false` | Freeze a loaded animation without resetting its clock. |
| `replayKey` | `0` | Change this value to replay the entrance. |
| `onReducedMotion` | — | Receive the loaded animation's reduced-motion setting. |
| `onAnimationError` | — | Receive an animation-module loading failure. |
| `className`, `style` | — | Style the square frame. |

No stylesheet import is needed. The square frame supplies sizing and Factory's approved 115% framing. Each SVG retains unique clip/gradient IDs, opaque foreground masks, original geometry, and its own backdrop. Theme or palette changes keep the loaded animation mounted.

For inherited app-wide theming, set `--omnitar-illustration-ink`, `--omnitar-illustration-accent`, `--omnitar-illustration-surface`, and `--omnitar-illustration-stroke-width` on a parent. Explicit props take precedence. Match the surface token to the surrounding page.

## Imports and availability

Prefer individual imports to keep bundles small:

```tsx
import { TeamPlanning } from '@omnitar/illustrations/team-planning';
import { IdeaFactory } from '@omnitar/illustrations/idea-factory';
import type { IllustrationProps } from '@omnitar/illustrations';
```

Named root exports are also available. Motion code is dynamically split from the initial render. Components are built directly from this repo's current drawing and motion sources; the package contains no alternate drawings or copied motion implementation.

The current catalog has 41 drawings, including fifteen motion-enabled scenes: six Automation and all nine current Agent Factory illustrations. Other 26 IDs use static fallback. Six replaced Factory studies retain their existing imports and animations, listed separately as `legacyIllustrations` from `@omnitar/illustrations/catalog`. The archive exports 47 components and 21 animations in total; the legacy studies are absent from the current Studio gallery. Factory production loops preserve the canonical gear/dot geometry, paired alternating pistons and two disappearing/re-forming chimney puffs. Full-size materials pass through taller doors beneath flat roofs; emerged outputs retain correct foreground occlusion. Release Crew assembles parts with two robotic arms on a low circular pad, then fires a small plume and flies entirely offscreen before starting the next rocket.

Use the separate metadata entry to select scenes without importing their artwork:

```ts
import { illustrations } from '@omnitar/illustrations/catalog';

const animatedAutomation = illustrations.filter(scene =>
  scene.groupId === 'automation' && scene.hasAnimation
);
```

Metadata includes stable IDs, names, groups, prompts, feature keywords and `hasAnimation`. Gallery display numbers are intentionally excluded because regrouping can change them.
