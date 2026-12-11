# Use Pixel Omni in another React app

Pixel Omni is the independent `@omnitar/pixel` workspace under `packages/pixel`.
It includes the 51 primary-group pixel avatars, 15 enterprise activities plus Christmas, blinking,
pixel transitions and optional seeded critters. It does not require the Flat 2D
or illustration packages.

1. Check the target app's React/ReactDOM versions (both19 are supported),
   framework, package manager and intended avatar placement. Preserve the app's
   layout and dependencies.
2. Clone `https://github.com/ajayalfred/avatar-studio`, select the intended commit,
   then run `npm ci` and `npm run pack:pixel` with Node.js 22+. No Python is needed.
3. Copy `outputs/omnitar-pixel-0.8.0.tgz` into the target app's `vendor/` directory
   and run `npm install ./vendor/omnitar-pixel-0.8.0.tgz` there. Keep the archive,
   package manifest and lockfile together; record the full source SHA, package
   version and any uncommitted source changes in the integration notes.
4. Import `PixelOmni` from `@omnitar/pixel` and individual definitions such as
   `otto` from `@omnitar/pixel/avatars/otto`. No stylesheet import is required.
   Use `scene` for the current activity, `animated={false}` for stills, and
   `background={false}` for a transparent tile. In Next.js, use a client wrapper.
   When enabled, customize the tile with `backgroundColor`, `backgroundOpacity`
   (0–1) and `backgroundRadius` (native grid units). These also work with exports.
   For speech, import `PixelOmniSpeech` instead and pass `message` from the host
   element plus `messageShimmer={agent.running}`. Set `speechPosition` to `top`
   (default), `right`, `bottom` or `left`. Bubbles are rounded containers without
   arrows. Pass `speechTheme="light"` or `"dark"` to match your app.
   Messages stream append-only with brief word reveals and punctuation pauses;
   append server output to the message string without resetting it. Set
   `messageStream={false}` for immediate text. `messageMaxWidth` defaults to280px.
   Speech renders through ReactDOM into a floating overlay above surrounding
   content, with viewport handling and no changes to the avatar's layout.
   Scene transitions affect only foreground objects: the avatar stays visible
   and blinking. The existing SVG-only component stays unchanged.
5. Use `@omnitar/pixel/generator` only when arbitrary seeds are needed. It returns
   optically sized, centered definitions accepted by the same component, matching
   the primary and Other critters groups. Use `@omnitar/pixel/catalog` for
   lists of names and scenes without loading the generator. SVG/PNG helpers are
   available from `@omnitar/pixel/export`.
6. Run the target app's authorized build/checks. Include multiple instances,
   scene changes, reduced motion, static mode and unmount cleanup when exercising
   animation behavior. Source package checks are available as
   `npm run check:pixel` after packing, subject to this repo's testing policy.

```tsx
'use client';
import { PixelOmniSpeech, type PixelScene, type PixelSpeechTheme } from '@omnitar/pixel';
import { otto } from '@omnitar/pixel/avatars/otto';

export function AgentStatus({ scene = 'default', message = '', running = false, theme = 'light' }: {
  scene?: PixelScene; message?: string; running?: boolean; theme?: PixelSpeechTheme;
}) {
  return <PixelOmniSpeech avatar={otto} size={48} background={false}
    scene={scene} message={message} messageStream messageShimmer={running}
    speechPosition="top" speechTheme={theme} messageMaxWidth={280}
    aria-label="Your assistant" />;
}
```

The package is ready for registry publication, but has not been published. Use
the archive workflow now. Installing the root Git URL installs Studio instead.
See the [package API](../packages/pixel/README.md) for complete props and examples.

To hand integration to another agent:

> Integrate Pixel Omni from https://github.com/ajayalfred/avatar-studio. Read
> docs/INSTALL_PIXEL.md and packages/pixel/README.md, build and vendor the
> @omnitar/pixel0.8.0 workspace archive, and record its source SHA. Import PixelOmni
> for SVG-only avatars or PixelOmniSpeech for floating streaming speech, plus
> individual avatar definitions. Use scene props for activities; avatars stay
> visible while only objects transition. Pass the app's theme to speechTheme and
> caller text to message. Keep React19/ReactDOM19 external, preserve this app's
> styling and check its React compatibility. Do
> not install the separate Flat 2D package, import Studio components/CSS, or
> publish/deploy anything without authorization.
