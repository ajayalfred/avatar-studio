# @omnitar/pixel

Pixel Omni for React 19. The package contains the 64 named avatars from Studio's
32 × 32 gallery, including the recolors. Themes, expressions, scenes and badges
all work without a Studio stylesheet. Each avatar has one authored grid.
Changing its display size scales the same pixels.

## Install

From the avatar-studio repository with Node.js 22+:

```sh
npm ci
npm run pack:pixel
```

Copy `outputs/omnitar-pixel-1.2.0.tgz` to the consuming app and install it there:

```sh
npm install ./vendor/omnitar-pixel-1.2.0.tgz
```

React and ReactDOM 19 are peers. Use the archive for installation until a registry
release is available. The build uses existing artwork and requires no Python.

## Components

```tsx
import { PixelOmni, PixelOmniTile } from '@omnitar/pixel';
import { otto } from '@omnitar/pixel/avatars/otto';

<PixelOmni avatar={otto} size={40} scene="thinking" />

<PixelOmniTile
  avatar={otto}
  size={64}
  emotion="smiling"
  background
  badge={{ initials: 'L', label: 'Lead' }}
  badgePosition="right"
  badgeColor="light"
  theme="dark"
  lead
/>
```

`PixelOmni` renders an SVG. `PixelOmniTile` wraps the same SVG to position an
optional HTML badge with fixed 11px text at any avatar size. Both forward their
ref and SVG attributes such as `className`, `style` and `aria-label` to the SVG.

| Prop | Values and defaults |
| --- | --- |
| `avatar` | An imported 32-grid avatar definition, required |
| `size` | 64px by default. Studio presets are 24, 32, 40, 48, 64, 96 and 128. Custom numeric sizes and SVG length strings also work. |
| `emotion` | `default`, `smiling`, `laughing`, `sleeping`. Default uses the avatar's expression, independent blinks, and occasional alternating glances. |
| `scene` | `default` or a scene ID listed below |
| `background` | Off by default. Enable for a diffused glow in the avatar's primary color. |
| `backgroundColor` | CSS color override for the tile |
| `backgroundOpacity` | Tile-only opacity from 0 to 1, default 1 |
| `backgroundRadius` | Opt into a solid, rounded tile with this corner radius in native grid units. |
| `animated` | True by default. Use false to render the selected still. |
| `active` | True by default. Use false to suspend motion and show the selected still. |
| `decorative` | False by default. Use true when surrounding UI already labels the artwork. |

| Additional `PixelOmniTile` prop | Values and defaults |
| --- | --- |
| `badge` | `{ initials, label? }`. Omit for no badge. `label` is the role tooltip and contributes to the accessible name. |
| `badgePosition` | `left`, `center` or `right` (default) |
| `badgeColor` | `light` (default) or `dark` |
| `theme` | `light` (default) or `dark`. In dark theme both badge styles swap their foreground and background colors. |
| `lead` | False by default. Adds a star before the initials of this instance. |

## Scenes and expressions

Activity scenes replace the avatar with an animated object. `christmas` adds the
animated hat to the avatar. Emotion and role badges appear when the avatar is
visible in `default` or `christmas`. Scene changes use the Studio's in-place
pixel dissolve. Expressions and scene loops keep their pauses, and offscreen,
hidden and reduced-motion views use the shared motion clock.

- `reading`, `searching`, `planning`, `run-history`, `overnight-run`
- `fetching-data`, `analyzing`, `writing`, `designing`, `testing`
- `processing`, `paused`, `stopped`, `waiting`, `thinking`
- `folder`, `browsing`, `chatting`, `pull-requests` (PR - Diff Review), `resolve-comment` (PR - Resolve a Comment), `tasks`, `subagents`
- `terminal`, `search-text`, `spaces`, `diffs`, `christmas`

The root entry exports `PIXEL_DENSITY`, `PIXEL_SIZES`, `PIXEL_SCENES`,
`PIXEL_EMOTIONS`, and TypeScript types including `PixelScene`,
`PixelEmotion`, `PixelOmniProps` and `PixelOmniTileProps`.

## Avatar imports and exports

Use individual imports such as `@omnitar/pixel/avatars/otto` to load one avatar,
or `@omnitar/pixel/avatars` for all 64. `@omnitar/pixel/catalog` carries metadata
only and exports `avatars`, `scenes`, `emotions`, `density` and `sizes`.

```ts
import { pixelSvg, pixelPng } from '@omnitar/pixel/export';

const svg = pixelSvg(otto, { size: 64, scene: 'christmas', emotion: 'smiling' });
const png = await pixelPng(otto, { scale: 2, scene: 'thinking' }); // Browser canvas
```

The still exports use the same artwork, scene, emotion and tile settings as the
component. The role badge is part of the HTML tile composition.

## Updating to 1.2

Use `run-history` for AUTO - Run history or `overnight-run` for AUTO - Overnight run.
Overnight run keeps the stars twinkling during the laptop's hold. The existing
`pull-requests` ID now plays PR - Diff Review. Use `resolve-comment` for
PR - Resolve a Comment. Both review scenes use lavender highlights and mint
check badges. Waiting for You holds its question mark before the redraw.

## Updating to 1.1

With `background` enabled, each avatar gets a soft glow whose shape is seeded
from its identity. SVG and PNG exports account for the glow's full spread.
Pass `backgroundRadius={8}` to use a rounded, muted tile. The release also
updates the Christmas hat, reduces the Searching magnifying glass and spaces
idle glances farther apart.

## Upgrading from 0.9

The 1.0 archive contains the current authored 32-grid cast. The Grid reference,
16-grid gallery, other critters and arbitrary-seed generator remain in Studio.
Remove the old `detail`, `pixelDensity` and `transition` props, and use `size`
for display sizing. Avatar definitions now carry one `artwork` field, replacing
the multi-detail `frames` map. The `/generator` subpath is absent from 1.0.
See `/catalog` for the available individual imports.

Upon authorized verification, run `npm run check:pixel` after packing to check
the installed archive in an isolated React consumer.
