# @omnitar/pixel

Standalone Pixel Omni avatars and activity scenes for React 19. Includes 51 primary-group
pixel avatars, the original 68-species/12-color seed generator, 16/12/8 detail,
independent blinking, 13 enterprise activities, the Christmas scene and optional floating speech bubbles.
Use React19 and ReactDOM19 as peer dependencies. Requires no Studio CSS,
fonts, image service, animation library or other Omnitar package.

## Build and install

This package is registry-ready but has not been published to npm. Build its
installable archive from the repository using Node.js 22+ and npm:

```sh
git clone https://github.com/ajayalfred/avatar-studio.git
cd avatar-studio
npm ci
npm run pack:pixel
git rev-parse HEAD
```

Copy `outputs/omnitar-pixel-0.9.0.tgz` into the target app's `vendor/` directory.
From that app, install it:

```sh
npm install ./vendor/omnitar-pixel-0.9.0.tgz
```

Keep the archive, manifest and lockfile in the consuming app's source control.
Record the source SHA and whether the build contained local edits. No sibling
clone or Python is required by the consumer. Building this workspace also needs
no Python: approved pixel assets are already checked in. The repository root is
the Studio app; installing its Git URL does not select this workspace package.

After a separate npm publication, installation can use
`npm install @omnitar/pixel`. That registry command is not available yet.

## Changes in 0.9.0

Excited and Focused are removed from Emotion. The remaining expressions are
Default, Happy, Curious, Surprised and Sleepy. Evaluating and Connecting are
removed from the scene catalog and TypeScript choices. Update callers using
those removed values before upgrading.

## Changes in 0.8.1

Sleepy’s Zzz starts farther right with a smaller first Z. The trailing letters
get smaller as they drift up/right, dwindle to one pixel and clear before looping.
All other expressions, scene objects and portrait artwork stay unchanged.

## Changes in 0.8.0

New independent `emotion` prop: Happy, Excited, Curious, Surprised, Focused and
Sleepy, plus Default to restore the original face. Expressions use the existing
document clock, preserve running scene objects and blink phases, and fit the
original silhouettes. Sleepy adds rising pixel Zzz. `PIXEL_EMOTIONS` and the
`PixelEmotion` type are exported for consumer controls. All earlier props remain
compatible.

## Changes in 0.7.1

Christmas pom-pom borders use softer light gray. The accepted rounded cap,
narrower brim, pom-pom geometry and avatar positions stay unchanged.

## Changes in 0.7.0

New `scene="christmas"` fits a pixel Santa hat to each avatar’s crown. It uses
the shared object-only pixel transport while the avatar keeps blinking. The
hat has a narrower white brim and a visible white pom-pom with a slate edge.
Sundae’s lower cone is simpler at16/12 detail; its face and palette stay intact.

## Changes in 0.6.6

Otto’s two eye highlights now both face the upper-right corner at 16/12 detail.
Its 8-detail dot eyes and all other artwork remain unchanged.

## Changes in 0.6.5

Waiting for You centers its compact question mark within the panel and uses
a thicker stroke at fine detail so it reads at 32px. Studio starts at 40px.
The reusable component still defaults to 48px unless its caller supplies `size`.
Speech previews remain off on page load.

## Changes in 0.6.4

Waiting for You restores the original compact pixel question panel from the
first enterprise scene set. Its shape is unchanged; both animated ink tones
retain contrast. The `waiting` scene ID and all props stay the same. Studio's
selected-avatar and gallery speech previews now both start off on page load.
The reusable speech component still shows caller-supplied messages.

## Changes in 0.6.2

Speech bubbles are plain rounded containers. Arrow geometry and all related
placement logic are removed. `speechPosition` still places the bubble above,
beside or below the avatar, with viewport handling. Streaming, themes, shimmer
and the 13px body text remain unchanged.

## Upgrading to 0.6.0

Connecting replaces Coordinating. Using Tools, Building and Summarizing are also
removed; update any `scene` values using those IDs. Speech bubbles now use regular
13px system body text, 8px padding and a lighter shadow. All other props remain
unchanged.

## A named avatar

```tsx
'use client';

import { useState } from 'react';
import { PixelOmni, type PixelScene } from '@omnitar/pixel';
import { otto } from '@omnitar/pixel/avatars/otto';

export function Assistant() {
  const [scene, setScene] = useState<PixelScene>('default');
  return <>
    <PixelOmni avatar={otto} size={48} detail={16} scene={scene}
      animated background aria-label="Your assistant" />
    <button onClick={() => setScene('reading')}>Read</button>
    <button onClick={() => setScene('thinking')}>Think</button>
    <button onClick={() => setScene('default')}>Reset</button>
  </>;
}
```

No stylesheet import is needed. Artwork is inline SVG with whole-pixel paths.

## Speech bubbles

`PixelOmniSpeech` adds a smooth, themed rounded bubble without arrows or tails.
Choose the bubble's position around the avatar. The message stays caller-owned:

```tsx
import { PixelOmniSpeech } from '@omnitar/pixel';
import { otto } from '@omnitar/pixel/avatars/otto';

<PixelOmniSpeech
  avatar={otto}
  size={48}
  scene="fetching-data"
  background={false}
  message={agent.statusText}
  messageShimmer={agent.running}
  messageMaxWidth={280}
  speechPosition="top"
  speechTheme="light"
  messageStream
/>
```

It accepts all `PixelOmni` props and forwards its ref to the avatar SVG.
`speechPosition` is `top` (default), `right`, `bottom` or `left`, relative to the
avatar.
`speechTheme="light"` (default) uses a white surface and dark primary text;
`speechTheme="dark"` uses a black surface and white text. Pass your app's theme.
Bubble placement uses the complete visible avatar/scene bounds and stays fixed
through its loop.
`PixelOmni` itself retains its original SVG-only DOM contract. Pass a different
`message` to each speaker; empty or whitespace text hides the bubble. Text
updates and bubble toggles preserve the mounted avatar, its blink phase and its
scene. Long words wrap, line breaks survive and caller text is escaped.

Speech is a fixed-position ReactDOM portal into the avatar's owner document body.
It floats above surrounding cards, labels and controls, escaping ancestor
clipping and stacking contexts. It occupies no layout space: the avatar wrapper,
gallery density and settings stay unchanged when a message appears. Scroll and
resize tracking share document subscriptions and schedule layout work only when
needed. Bubbles shift inside the viewport and flip to the opposite side when
the preferred side lacks room. Hovering/focusing an avatar raises its bubble over
other bubbles. Bubbles do not intercept pointer input. Nothing is portaled on
the server; the out-of-flow SSR fallback remains safe to import without a DOM.

Messages stream append-only: each new word gets a brief120ms opacity reveal,
with roughly110–170ms between words and short pauses after punctuation. Existing
words keep their DOM nodes and never replay. Server chunks extending `message`
continue from the revealed prefix, including partial words; replacements and
avatar changes start a fresh message. The full message footprint is measured
inside the floating bubble, so its wrapping stays steady without reserving space
in the host layout. `messageStream={false}`, `animated={false}`,
`active={false}` and reduced motion show the full message immediately. Hidden
pages and offscreen bubbles pause streaming. One timeout is shared per document
and released on unmount, including StrictMode. Screen readers receive the whole
message once instead of announcements for each word; decorative gallery previews
remain silent.

Shimmer defaults on and matches the workflow canvas running-step sweep:
1800ms,28px spread,20° tilt. The text and readable base adapt to the surface.
`messageShimmer={false}`, `animated={false}` or `active={false}`
shows steady text. Reduced motion, hidden documents and offscreen speakers
pause the effect. It uses native Web Animations with shared document listeners
and no extra JavaScript RAF; browsers without it get static text.

The bubble uses the system body font at13px/18px, regular weight,8px padding
and12px corners, with a soft low-opacity shadow.
`messageMaxWidth` defaults to280 CSS pixels and is capped by the viewport.
Use `containerClassName`/`containerStyle` for the speaker's surrounding layout;
the inherited `className`/`style` still apply to the avatar SVG. Optional
container CSS variables are `--omni-speech-background`, `--omni-speech-color`
and `--omni-speech-shimmer-base`. Keep those colors contrasting if overriding.
CSS variables supplied through `containerStyle` are also copied to the portaled
bubble. Style the avatar wrapper with `containerClassName`/`containerStyle`;
ancestor selectors cannot reach the portaled bubble. No external CSS, font
download or Studio runtime is required.

| Speech prop | Default | Behavior |
| --- | --- | --- |
| `message` | `""` | Caller-owned text; empty/whitespace hides the bubble. Append server output to this string. |
| `speechPosition` | `"top"` | `"top"`, `"right"`, `"bottom"`, `"left"`; viewport-aware bubble placement. |
| `speechTheme` | `"light"` | White/dark-text bubble, or `"dark"` for black/white-text. Pass the host app's theme. |
| `messageStream` | `true` | Append-only word reveal; false shows complete text immediately. |
| `messageShimmer` | `true` | Workflow-style shimmer, independently configurable. |
| `messageMaxWidth` | `280` | Maximum bubble width in CSS pixels or a CSS length. |
| `containerClassName`, `containerStyle` | — | Avatar wrapper styling; speech CSS color variables also reach the portal. |

## Portrait presentation

All 51 primary-group avatars and generated critters use optical sizing at every detail. Starting from
the shared 64%-height fit, portraits balance visible pixel area toward 35% of
the tile, with corrections limited to 20% larger or 12% smaller. Narrow bodies
get a modest boost, and thin antennae or tips no longer dictate their size.
Centering is independent of sizing: portraits balance the opposing gaps around
their complete visible outlines, so tapered heads like Dewey's sit centrally.
Accepted optical scales are preserved; Stella is reduced by 6%, and Milo has
an 8% width-only adjustment with its height unchanged.
Every edge retains at least 9% clearance, including all appendages. Other
portraits scale uniformly; source grids and face geometry stay unchanged.
Blinks and transitions retain this fit;
foreground scene objects keep their existing size and corner anchor.
Import individual avatars to keep unrelated artwork and the seed atlas out of
the application's bundle. The aggregate `@omnitar/pixel/avatars` entry exports
each named definition plus `avatars` (all 51 primary avatars) and `originalAvatars` (the 25
original named pixel counterparts). These contain pixel artwork only; they do
not depend on the separate Flat 2D package.
Fizz is in Other critters rather than the primary group; its existing individual
`@omnitar/pixel/avatars/fizz` import remains available.

## Component props

| Prop | Default | Behavior |
| --- | --- | --- |
| `avatar` | Required | A named definition or the result of `createPixelIdentity`. Treat definitions as immutable. |
| `size` | `48` | Square display size, as a number or CSS length. |
| `detail` | `16` | `16`, `12` or `8`; preserves the selected artwork's native padding. |
| `scene` | `"default"` | Default portrait or one of the activities below. |
| `emotion` | `"default"` | `"happy"`, `"curious"`, `"surprised"`, or `"sleepy"`. Loops the facial expression independently of the scene; Default retains the original face. Sleepy includes rising pixel Zzz. |
| `animated` | `true` | Blinking, activity loops and scene transitions. False shows an open-eye still with no animation scheduler. |
| `active` | `true` | False releases playback and shows a still; useful for app-controlled tabs. Re-enabling resumes the retained controller state. |
| `background` | `true` | Show the avatar's pastel tile. False gives a transparent backdrop. |
| `backgroundColor` | Avatar's background | Override the tile fill color. |
| `backgroundOpacity` | `1` | Tile-only opacity, clamped to `0`–`1`. Avatar and scene objects remain opaque. |
| `backgroundRadius` | `floor(native sprite width / 4)` | Corner radius in native SVG grid units, clamped to `0`–half the tile width. Use `0` for square corners. |
| `transition` | `"dissolve"` | `"dissolve"` or `"beam"`;650ms transport for foreground objects only. The avatar stays visible and blinking. |
| `decorative` | `false` | Hide the SVG from assistive technology. |
| `aria-label` | Avatar name | Override the accessible name. Other SVG accessibility attributes are forwarded. |
| `className`, `style` | — | Customize this SVG without styling the host application. |
| `ref` | — | Access the SVG element; use props to select playback. |

```tsx
<PixelOmni avatar={otto} size={48} background
  backgroundColor="#C0E7E4" backgroundOpacity={0.5} backgroundRadius={4} />
```

The existing radius defaults remain unchanged: `4` grid units at 16 detail,
`3` at 12 detail and `2` at 8 detail. For Otto's 22-unit tile at 48px, a radius
of `4` appears as approximately `8.7px`. Radius scales with display size. Opacity
and radius accept finite numbers. These props affect only the background tile;
changing them preserves the mounted avatar and animation playback. The Studio's
Tile background switch still starts off on page load.

Scenes: `default`, `reading`, `searching`, `thinking`, `planning`, `fetching-data`,
`analyzing`, `writing`, `designing`, `testing`,
`processing`, `paused`, `stopped`,
`waiting`, `christmas`. Paused and Stopped use steady symbols while the avatar still blinks.
Thinking uses a wide rounded cloud against the top-right tile edges, with
centered dots; other objects stay within their bottom-right 60% region.
Christmas is a steady crown-mounted accessory with a red cap, white trim and
outlined white pom-pom. Use `<PixelOmni avatar={otto} scene="christmas" />`;
SVG/PNG exports and `PixelOmniSpeech` support the same scene. The hat follows
each portrait’s optical fit and stays clear of the eyes; it does not resize the
avatar. It is the crown-placement exception to the usual object corner.

The8 Lucide enterprise scenes use pixel versions of Lucide icons on opaque,
borderless paper backings, including `database-arrow-up` for Fetching Data.
Each active icon has a short part animation; Paused/Stopped remain steady.
Coordinating, Using Tools, Building and
Summarizing are removed from the current scene catalogue and `PixelScene` union.
Their precompiled frames work offline and add no Lucide runtime dependency.
Lucide/Feather license notices ship in `THIRD_PARTY_NOTICES.txt`.

Version 0.2 replaces the playful scene IDs. Use `processing` in place of `working`;
`percolating`, `puzzling`, `cooking`, `crunching`, `brewing`, `noodling` and
`checking` are removed. Choose the corresponding enterprise activity above.
`PixelScene` is the matching TypeScript union. `PIXEL_SCENES`, `PIXEL_DETAILS`
and `PIXEL_SIZES` are exported from the root for client controls.

Activities retain the blinking default avatar behind the foreground object.
Changing scenes transports only the foreground objects with fully opaque pixels.
The avatar stays visible and blinking through Default, scene-to-scene switches,
interruptions and returns to Default; it never dissolves or gets recreated.
Size/background changes retain the mounted SVG and playback. Reduced motion
shows a still; hidden documents and offscreen instances stop advancing. All
instances in a document share one animation clock and observer, with independent
blink phases. The last unmount releases subscriptions and scheduled work.

`emotion` also works on `PixelOmniSpeech`. The exported `PIXEL_EMOTIONS` list
and `PixelEmotion` type provide the available choices. For example,
`<PixelOmni avatar={otto} emotion="happy" scene="reading" />` keeps the reading
object running while the face loops. Changing emotion preserves the SVG, scene
phase and independent blink timing. All portraits and seeded critters use the
same expression vocabulary, fitted to their existing face and body. Happy eyes
retain a clear native-pixel gap from authored mouths. Reduced motion or disabled
playback shows a still expression, and offscreen/hidden loops pause.

Static scenes render on the server, including their foreground objects.
Importing the package does not access the DOM. In Next.js App Router, put
interactive usage in a client component. With independent React roots, use
distinct matching `identifierPrefix` values for server rendering and hydration.
React is a peer dependency and is never bundled.

## Seeded critters

The optional generator entry loads the full original atlas. Arbitrary seeds keep
the original stable SHA-256 mapping; the generator needs Web Crypto (HTTPS or
localhost in browsers, or Node.js 22+).

```tsx
import { createPixelIdentity } from '@omnitar/pixel/generator';

const cat = await createPixelIdentity('agent-87');
// Pass cat as <PixelOmni avatar={cat} scene="searching" />.
```

In a client component, resolve the promise in an effect, guard against stale
results when the seed changes, and render once the definition is available. A
server can also create the definition and pass it into the client component.
The generator exports `PIXEL_SPECIES`, `PIXEL_COLORS`, `PIXEL_VERSION` and
`REPRESENTATIVE_SEEDS`.
Generated critters use the same optical sizing, safe framing and visual
centering as the primary group, including in activity scenes and still exports.

Metadata-only imports work without loading React, artwork or the generator:

```ts
import { avatars, scenes, details, sizes } from '@omnitar/pixel/catalog';
// avatars: stable IDs, names, seeds, species and individual import paths.
```

## Still exports

```ts
import { pixelSvg, pixelPng } from '@omnitar/pixel/export';

const svg = pixelSvg(otto, { scene: 'reading', detail: 16, size: 320, background: false });
const png = await pixelPng(otto, { scene: 'reading', detail: 16, scale: 16 });
```

Both export helpers also accept `backgroundColor`, `backgroundOpacity` and
`backgroundRadius` with the same units and defaults. PNG colors must be directly
usable by the browser canvas; resolve CSS variables to colors before exporting.

SVG export is DOM-free. PNG export needs a browser canvas and returns a Blob;
`scale` multiplies each native tile pixel. Both capture the selected scene's
canonical still pose, rather than a live transition. Downloads are owned by the
host app. Export helpers do not import the avatar catalog or seed atlas.

## Maintenance and checks

From the repository, `npm run build:pixel` builds the workspace and
`npm run pack:pixel` builds and packs the archive. When tests are authorized,
`npm run check:pixel` checks the actual archive in an isolated React consumer,
including canonical pixels, server rendering, types, bundle isolation and
animation lifecycle. Follow the repository's local verification policy.

Studio consumes this package. Builds use the canonical Pixel Omni artwork and
motion sources without editing generated assets or carrying an alternate set
of animation rules. The package has independent versioning and no dependency on
`@omnitar/react`, `@omnitar/scenes` or `@omnitar/illustrations`.
