# Use the illustrations in another React app

Use `@omnitar/illustrations`, the standalone React 19 package in this repository. It contains all 41 current illustrations, including the nine current Agent Factory scenes. Every component accepts `animated`; it defaults to `false`. Six Automation and nine Factory components have optional animation. Other scenes show their static illustration when animation is requested.

The package needs no Studio stylesheet, avatar runtime, image service, or animation dependency. It renders editable inline SVG and supplies its own scoped sizing, masks, theme defaults and Factory framing.

## Build a portable archive

Use Node.js 22+ and npm. Python is not needed for the illustration package.

```sh
git clone https://github.com/ajayalfred/avatar-studio.git
cd avatar-studio
# Optionally check out the reviewed source commit before installing.
npm ci
npm run pack:illustrations
npm run check:illustrations
git rev-parse HEAD
```

Copy `outputs/omnitar-illustrations-0.4.0.tgz` into the target app's `vendor/` directory and install it using that app's package manager:

```sh
npm install ./vendor/omnitar-illustrations-0.4.0.tgz
```

Keep the archive, dependency manifest and lockfile in the target app's source control. Record the full source commit SHA, repository URL and package version in its integration notes. Use a reviewed commit on `main`; a later upgrade should intentionally replace the archive and refresh the lockfile. Installing this repository's root Git URL installs the Studio project instead of the illustration package.

Check that the target app uses React 19 before installing. Preserve its existing dependency choices, layout, styles and build commands; a React major-version upgrade is separate work.

## Import a component and choose its mode

Prefer individual imports so unused illustrations stay out of the initial bundle:

```tsx
'use client';

import { IdeaFactory } from '@omnitar/illustrations/idea-factory';
import { ReleaseCrew } from '@omnitar/illustrations/release-crew';

export function AgentFactoryArt({ running = false }: { running?: boolean }) {
  return <div style={{ background: '#f7f7f7' }}>
    <IdeaFactory size={240} surface="#f7f7f7" />
    <ReleaseCrew
      size={240}
      animated={running}
      theme="light"
      accent="#38a1ff"
      surface="#f7f7f7"
      aria-label="Robotic arms assemble and launch a rocket"
    />
  </div>;
}
```

Named root imports are also available:

```tsx
import { BriefToFeature, DataToReport } from '@omnitar/illustrations';
import type { IllustrationProps } from '@omnitar/illustrations';

const options: IllustrationProps = { animated: true, size: 240, backdrop: true };

export function WorkIllustrations() {
  return <>
    <BriefToFeature {...options} />
    <DataToReport animated={false} size={240} />
  </>;
}
```

In frameworks with React Server Components, put interactive usage in a client component. The package still renders static SVG during server rendering and does not access the DOM at import time. Independent React roots should use distinct matching `identifierPrefix` values.

## Props and host styling

Use `animated` to enable motion, `paused` to freeze it, and a changing `replayKey` to replay the entrance. Motion loads asynchronously only when requested. Reduced-motion preferences show the canonical still; offscreen and hidden-page animations suspend, and disabling/unmounting releases controllers, observers, listeners and RAF work. `onAnimationError` can report loading failures while static artwork remains available.

Set `theme="dark"` for dark ink defaults. `ink`, `accent`, `surface`, `strokeWidth` and `backdrop` are independent props. **Match `surface` to the actual surrounding background** so foreground masks stay opaque. App CSS variables work as prop values, or set the scoped `--omnitar-illustration-*` tokens on a parent. No global stylesheet import is required.

`size` accepts pixels or a CSS size such as `"100%"`; place responsive instances in the target app's existing layout. `className` and `style` apply to the square frame. SVG accessibility attributes go to the SVG. Supply an informative `aria-label`, or use `decorative` when nearby text already supplies the meaning.

The [package README](../packages/illustrations/README.md) lists every prop and default. Existing host styles should not be replaced with Studio gallery CSS.

## Choose illustrations from metadata

```ts
import { illustrations } from '@omnitar/illustrations/catalog';

const factoryScenes = illustrations.filter(scene => scene.groupId === 'factory');
const motionScenes = illustrations.filter(scene => scene.hasAnimation);
```

Metadata imports no artwork. Use stable scene IDs rather than gallery display numbers. Six replaced Factory concepts remain available as compatible imports and in `legacyIllustrations`; they are separate from the current catalog.

## Verify the integration

`npm run check:illustrations` installs the real archive into an isolated consumer and checks all 47 current/compatible components, 94 canonical SVG comparisons, TypeScript/SSR, per-scene bundles, lazy motion and all 21 current/legacy motion lifecycles. In the target app, run its normal build and relevant tests, exercise animated/static toggling and multiple instances, and verify its surface/theme props and reduced-motion behavior.

Report the source commit, package version, vendored archive path, chosen components and target-app checks. Building this archive does not publish it to a registry or modify another app automatically.
