![OMNI STUDIO avatar collection](docs/images/avatar-studio.png)

# OMNI STUDIO

Reusable animated SVG avatars for React, plus OMNI STUDIO to explore all 25 characters, four procedural materials, facial expressions, body motions, and task activities. No backend, API key, image service, or external media host is required.

## Install the avatars in another app

**Starting from this GitHub link? Start here.** The reusable package is `@omnitar/react` in `packages/react`. The repository root is the Studio app. Build the workspace package from a clone, then install its generated archive in your own app.

Build requirements: **Node.js 22+, npm, and Python 3**. The consuming app needs **React 19** and a bundler that supports ESM and CSS imports. Python and this repository's build tools are needed only to produce the archive.

**1. Clone, build, and verify the package:**

```sh
git clone https://github.com/ajayalfred/avatar-studio.git
cd avatar-studio
npm ci
npm run pack:library
npm run check:package
git rev-parse HEAD
```

This creates `outputs/omnitar-react-0.1.0.tgz`. Record the printed commit SHA with your integration so upgrades can be reproduced. To use a specific revision, check it out before building. Generated archives and `dist/` are intentionally excluded from Git; build them after cloning. Directly installing the repository's Git URL targets the Studio root rather than the avatar package.

**2. Install the archive in your target app:**

Run these commands from the target app's root. This example assumes the cloned `avatar-studio` folder is beside that app; adjust the copy source if it is elsewhere.

```sh
mkdir -p vendor
cp ../avatar-studio/outputs/omnitar-react-0.1.0.tgz vendor/
npm install ./vendor/omnitar-react-0.1.0.tgz
```

Keep the archive in the target app's source control together with its updated package manifest and lockfile. That lets another developer or CI run `npm ci` without your local clone. The installed package includes its own TypeScript declarations and integration README. It does not require the Studio, historical images, Python, or an image service at runtime.

**3. Use a character:**

```tsx
'use client';

import { useRef } from 'react';
import { Omnitar, type OmnitarHandle } from '@omnitar/react';
import { otto } from '@omnitar/react/avatars/otto';
import '@omnitar/react/styles.css';

export function AssistantAvatar() {
  const avatar = useRef<OmnitarHandle>(null);
  return <>
    <Omnitar ref={avatar} avatar={otto} size={48} material="felt"
      activity="reading" aria-label="Your development companion" />
    <button onClick={() => avatar.current?.play('jump')}>Jump</button>
    <button onClick={() => avatar.current?.express('happy')}>Happy</button>
  </>;
}
```

Import the CSS once in your app's supported global CSS import location. With Next.js App Router, use a client component for the interactive avatar and put the CSS import in `app/layout.tsx`. Each character has an individual import, so an Otto-only consumer does not bundle the other 24 avatars or gallery media.

See the [complete API](packages/react/README.md), [agent integration checklist](docs/INSTALL_FROM_GITHUB.md), and [runnable React example](examples/react-consumer/README.md). Material choices are `flat`, `felt`, `satin`, and `ghostly`. Omit `activity` for independent facial cycling, or set `expression="neutral"` for a calm resting face. Body motions play only when commanded.

### Give another agent this repository

You can send this prompt along with the GitHub URL:

> Integrate Omnitar avatars from https://github.com/ajayalfred/avatar-studio into this app. Start with the root README's installation steps and docs/INSTALL_FROM_GITHUB.md. Read AGENTS.md and packages/react/README.md. Build and verify the workspace package, copy its .tgz into this app's vendor folder, install it, and use the public Omnitar component with individual character imports. Preserve this app's existing layout, styles, and React version; check React 19 compatibility first. Include the package CSS once, verify the integration using this app's checks, and record the source commit SHA.

## Install Pixel Omni in another app

Pixel Omni has its own independent **`@omnitar/pixel`** package. It includes all 51
primary-group pixel avatars, 13 enterprise activities plus Christmas, blinking and Dissolve/Beam
transitions. The optional generator preserves arbitrary seeded critters. It has
no dependency on the separate Flat 2D, Scenes or New Scenes packages, and needs
no Studio CSS or fonts. The consuming app needs React 19.

```sh
npm ci
npm run pack:pixel
git rev-parse HEAD
```

Copy `outputs/omnitar-pixel-0.9.0.tgz` into the target app's `vendor/` folder:

```sh
npm install ./vendor/omnitar-pixel-0.9.0.tgz
```

```tsx
'use client';
import { PixelOmni } from '@omnitar/pixel';
import { otto } from '@omnitar/pixel/avatars/otto';

<PixelOmni avatar={otto} size={48} scene="reading" animated background />
```

Use individual avatar imports to avoid loading unrelated artwork. Change `scene`
to select an activity or return to `"default"`; set `animated={false}` for a
still. `@omnitar/pixel/generator`, `/catalog` and `/export` are separate optional
entries. Node.js 22+ is required to build/pack; Python is not required. The package
is ready for npm publication but currently installs from the archive. Keep the
archive and lockfile in the target app and record the source SHA/local changes.
See the [Pixel Omni integration guide](docs/INSTALL_PIXEL.md) and
[complete package API](packages/pixel/README.md). When tests are authorized,
`npm run check:pixel` verifies the actual archive in an isolated consumer.

## Install the illustrations in another app

For installation and component examples, see [Use the illustrations in another React app](docs/INSTALL_ILLUSTRATIONS.md).

The separate `@omnitar/illustrations` workspace packages all 41 current New Scenes drawings. Every component accepts `animated={false | true}`, defaulting to static. All nine current Factory scenes and six Automation scenes load motion on demand. Six earlier Factory components and their animations remain available as backward-compatible named/per-scene exports, listed separately as `legacyIllustrations` in the catalog entry. Theme props, opaque masks, gradient backdrops, accessibility and Factory framing are included without Studio CSS.

```sh
npm ci
npm run pack:illustrations
npm run check:illustrations
git rev-parse HEAD
```

Copy `outputs/omnitar-illustrations-0.4.0.tgz` into the target app's `vendor/` folder and install it with `npm install ./vendor/omnitar-illustrations-0.4.0.tgz`. Commit the archive and lockfile in the target app, recording this repo's source SHA. The consumer needs React 19; producing this package needs Node.js 22+, with no Python build step.

```tsx
import { DailyBriefing } from '@omnitar/illustrations/daily-briefing';

<DailyBriefing animated={true} size={320} theme="dark"
  accent="var(--brand-primary)" surface="var(--page-background)" backdrop />
```

Use a client component in Next.js. `animated={false}` renders the static version without an animation clock. Reduced motion, offscreen suspension and cleanup remain built in. See the [illustration package API](packages/illustrations/README.md) for all props, individual imports and catalog availability.

To delegate integration to another agent, send this prompt with the repository URL:

> Integrate New Scenes illustrations from https://github.com/ajayalfred/avatar-studio. Read packages/illustrations/README.md, build with npm run pack:illustrations, verify with npm run check:illustrations, and vendor the generated .tgz in this app. Use individual @omnitar/illustrations imports and its animated boolean prop; check catalog.hasAnimation because fifteen current scenes have motion. Preserve this app's React version and layout, map its theme colors to ink/accent/surface, and record the source commit SHA. Do not import Studio gallery components or CSS.

## Deploy the Studio

Keep changes local until the user explicitly requests delivery. **CPD** authorizes commit, push and deploy for the current batch; a request for one action authorizes only that action. Do not publish automatically after completing work.

All Vercel commands for this repository target [databricks-design/agentic-coding-ajay](https://vercel.com/databricks-design/agentic-coding-ajay/) using the work account `ajayalfred-data`. `delivery.config.json` pins the project and team; `npm run setup:delivery` writes the local Vercel link, and `npm run deploy:production` deploys the exact pushed `main` commit through the existing Git integration. The command automatically loads and refreshes the saved project-local work login; if reconnection is needed, it uses official device login and resumes. `npm run login:vercel` reconnects separately. Keep code on `main`: a SHA-valued Vercel source is the same immutable main commit. Follow [the project delivery rule](docs/PROJECT_DELIVERY.md).

## Run the Studio locally

**Pixel Omni** shows a gallery with a curated group of 51 avatars and 50 other
critters, including both hedgehogs. Both groups use
the same optical sizing and centered framing. The120-seed sample collection
has been removed; arbitrary seed generation remains available for Other critters.
`src/pixel-omni/collections.js` records group membership and
single-word display names and original color/species aliases.
Pixel Omni opens at 64px with the 32 × 32 Otto selected. The selected preview
occupies a square to the left of the toolbar, with the name centered below the
artwork. On narrow screens the preview sits above the controls. The full-width
gallery scrolls independently below both, separated by an edge-to-edge divider.
Its centered content is capped at 1120px, which fits up to ten default-size tiles per row.
Emotion offers Default, Smiling, Laughing, and Sleeping. The Scenes row below it offers
standalone work objects, including Browsing, Chatting, Pull requests, Tasks,
Subagents, Terminal, Search text, Spaces and Diffs. Selecting a scene replaces
each portrait and the preview with that object in the avatar's palette.
Scenes and portraits dissolve and form in place on the same timing.
Writing fills the page line by line, Reading turns a page, and each
other activity loops through its own action. Paused and Stopped show steady
symbols. Each object uses one 32 × 32 design at every display size. Choose
Avatars to return to portraits or Christmas to put Santa hats on the 32 × 32
avatars. The hat's tip and pom-pom flick briefly while the brim stays in place.
Emotion applies to those avatars, including their selected preview.
The 16 × 16 avatars show their default faces with independent blinks.
Sleeping draws Zzz directly on the 32 × 32 grid. Smaller letters follow the
lead Z as the trail rises, shrinks, and clears. Scenes buttons fill the available width and
wrap naturally as needed, without truncation or a forced row break. Wrapped rows
align under Avatars and both row/button gaps are4px. Tile background sits next
to Size below. Size shows 32/40/48/64 plus a chevron menu for 24/96/128,
with hover, click and keyboard support. Search, the All critters title and
download buttons are removed from Studio.
The 32 × 32 section shows a curated set of hand-drawn portraits and the Grid tile. The
first seven designs live in `src/pixel-omni/first-row-32.js` and `otto-32.js`.
The remaining designs live in `src/pixel-omni/primary-portraits-32.js`.
The 32 × 32 portraits and their recolors use a fixed shuffled order after
Grid and Otto. Recolors use palettes from the 16 × 16 Primary and Other
critters sections.
The complete Primary group appears at 16 × 16, followed by Other critters.
Each section has a small uppercase heading and a divider. At 32-grid density,
portraits use inset shading along the lower and right edges, with Otto as the reference.
The redrawn open eyes use Otto’s 7 × 7 eye as a base, with proportions
adapted to each avatar’s 16-grid expression and glints at the upper left.
Mochi and Tango share the same closed-eye arcs in their default 32-grid portraits.
At 32-grid density, Smiling uses closed-eye arcs
and smile, with the eyes lifting at most one grid cell from their resting position.
Sixteen pixel silhouettes have clearer shape-specific
contours; Mochi, Bean, Nimbus, Brio, Penny, Sol, Echo, Faye and Puff retain their
previous pixels. Otto’s tapered starfish has a raised face, Sky Cow’s highlighted
eyes and no eyebrow-like bars. When enabled, each tile uses a muted tint of the
avatar’s primary color. The other24 avatars
keep their original faces. Flat 2D tiles add one native pixel of padding per side.
Default avatars blink independently every four seconds and otherwise stay still.
The gallery toolbar’s **Scene** control has13 enterprise activities in front of the default avatar:
Reading, Searching, Thinking, Planning, Fetching Data, Analyzing, Writing,
Designing, Testing, Processing, Paused, Stopped and Waiting
for You. Christmas adds a crown-fitted red Santa hat, narrower white trim and
a white pom-pom with a visible slate edge. Select Christmas in Scene to preview
every avatar; use `scene="christmas"` in React or still exports.
Paused and Stopped have steady
symbols; the other activities animate. The avatar stays visible and blinking.
Objects occupy up to60% of each tile dimension at the padded bottom-right corner.
Thinking is the exception: a simpler, wider rounded cloud reaches the top and
right tile edges to cover the avatar's upper-right silhouette. Its three dots
are centered inside the main cloud, excluding the trailing bubbles.
Searching retains its white lens, avatar-colored rim and two-pixel diagonal
handle. Processing uses the smaller spinner inside a warm-white circle.
Reading retains its broad rectangular page without folded corners. Waiting for
You uses the compact native-pixel question panel, with its question centered
and a thicker fine-grid stroke for 32px readability. Studio starts at 40px.
The8 Lucide enterprise activities use matching Lucide icons converted to the
native pixel grid, with dark strokes and borderless opaque paper backings.
Fetching Data uses `database-arrow-up`, with a rising arrow; other icons select
dates, grow chart bars, write and check. Paused
and Stopped have steady, filled symbols centered on their backings. Sequences
start at their first beat. The vendored SVGs, icon-to-scene mapping, motion and
license are documented in `scripts/pixel-omni/lucide/README.md`. Regenerate with
`npm run generate:pixel:scenes`; no Lucide runtime or network requests are needed.
Run `npm run check:pixel:contrast` after changing scene objects; it checks all
gallery palettes, detail grids and eight motion phases.
Every scene change uses a650ms pixel dissolve for foreground objects only:
the outgoing object scatters and clears before the next reforms. The avatar
stays visible and blinking throughout. Studio always uses Dissolve and has no
transition selector; the package retains its optional Beam style. Transitions
apply from Default, back to Default and between activities, with opaque object
pixels and no object fades. Avatar layers retain
their optical size and never dissolve or remount. Reduced motion shows static
poses. Flat 2D avatars and critters share identical scene object geometry and
motion; only their colors and portrait padding differ.

Size choices are 24, 32, 40, 48, 64, 96 and 128px. The seeded generator retains its
12 colors and arbitrary seeds. The labeled Tile background switch controls
the pastel tiles and defaults off on page load. Avatar names use regular all-caps
text and wrap inside their cells. The reusable package retains16/12/8 detail
and SVG/PNG export APIs; exports capture the selected scene as a still. Open `#/pixel-omni` from the page menu. See
[scripts/pixel-omni/README.md](scripts/pixel-omni/README.md) for provenance and
regeneration; the React studio and runtime live in `src/pixel-omni/`.

Install the independently packaged `@omnitar/pixel`0.9.0 archive
using [the integration guide](docs/INSTALL_PIXEL.md); React19 and ReactDOM19
remain external peers. npm registry publication has not been performed.

Requires Node.js 22+ and npm. The generated SVG catalog is included.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The top-left page menu opens on hover or click and remembers the last page in local storage; an explicit hash route takes priority. Pixel Omni opens on a first visit. Flat 2D uses 96px avatars, light mode, Satin material, and independent automatic facial cycles. Clicking any named face synchronizes the cast and stops automatic faces until reload. Body motions and rotation videos play only on click.

**Felt** sits directly below Flat 2D in the page menu at `#/felt`. Its separate
24-avatar study (Orbit omitted) softens the original outlines with rounded brush-like corners,
slightly brighter pastel colors, a user-supplied long-pile fur PNG and softly blended plush shading, with fuzzy
edges. It uses Flat 2D's gallery spacing and names, with no local controls.
Glossy black pill-shaped eyes carry all nine expressions, independent blinks
and gaze that curves around an invisible sphere. Closed eyes become straight,
round-ended horizontal slits, including Happy and Wink; they never arch into
crescents. Broad, soft highlights and shading give the bodies a little stuffed
volume. Eyes carry a compact, bright upper-right reflection over a near-black
bead. Wink closes in 75ms, holds for 85ms and reopens in 130ms; the paired
150ms blink is unchanged. Expressions enter in 180ms and glances take 230ms.
Bodies stay front-facing, with soft vertical breathing, small springs and
axis-aligned squash/stretch. Eye gaze stays expressive. A thin translucent
undercoat and finer fringe blend the edge into the fur. One gallery clock
drives body and eyes, pauses offscreen or on hidden pages, and becomes still
for reduced motion.
Sources live in `src/felt/`; the original Flat 2D artwork and material remain
independent of this study.

Its locally bundled white-fur PNG is tinted so each avatar retains its
pastel hue and the swatch's top-left light/bottom-right shading. Longer curved
fibers soften the silhouettes; SVG geometry clips the body while the eyes
animate independently. The supplied Pngtree watermarks remain in this local study.
See [texture provenance and regeneration](src/felt/textures/README.md).

The **Glowing orb agent** header tab has four luminous variations—Azure, Mint, Lilac, and Ember—with soft halos and expressive dark eyes. Choose a glow and a state, or leave Auto selected to cycle through Idle, Listening, Thinking, Done, Needs you, and Paused. The six small previews loop independently. Playback freezes on tab/visibility exit; reduced motion shows static poses. This study belongs to Studio and is separate from the reusable avatar package and historical standalone gallery.

The **Scenes** header tab shows the Hairline motion library: isometric line-art loops starring Omnitar avatars, opening in a centered single-column thread up to 1200px wide. Switch to the 3-column grid for an overview; both layouts use 10:7 tiles, with backgrounds and strokes that follow the Studio theme. **Playground** has seven scenes (Factory, Seesaw, Trampoline, Reading, Garden, Elevator, Planning) and **Empty states** has five (Automations, Workflows ×2, Inbox, Canvas). Factory cycles six distinctly colored avatars, with matching Satin input blobs, a fast chute fall, and a longer output conveyor. Scenes load only when the tab opens, pause while scrolled out of view or when the page is hidden, and pin to a rest frame under reduced motion. They live in the `@omnitar/scenes` workspace (`packages/scenes`); its `docs/` holds the motion-language spec, reviewer rubric and polish brief. For frame-by-frame review, open `/?view=scene-review&scene=Factory&frames=12&at=0.5` on the dev server.

Each avatar gently floats up and down on an independent phase of a 3-second idle cycle above a shared invisible floor. All silhouettes have the same resting clearance, with a wide, soft diffused shadow below. The shadow follows sideways movement and the live silhouette, spreading and fading as the avatar rises and tightening as it comes down. Gestures, spins, tasks, materials, and Huddle retain their existing behavior. Reduced motion keeps the floating pose and shadow static.

The Costumes row starts with Santa hat. Toggle it to give the whole cast fitted red caps with white brims and pom-poms, or click again to remove them. Hats follow the avatars through floating, gestures, tasks, and Huddle while facial playback continues. Costumes start off and stay selected across size, material, theme, and tab changes.

Eyes sits beside Costumes with Dark and Light segments. Dark keeps the original complete face. Light shows white eyes at 1.3× with no eyebrows or mouth, including with Ghostly. Switching appearance preserves all body motion, facial timing, tasks and costume selection.

Huddle toggles a centered, narrow, vertically scrolling chat-style list with one left-aligned avatar/group per row, 12px of space above and below, and gray dividers. The studio stays full-width and its controls remain centered. It automatically selects 48px on entry; size controls remain usable, and leaving Huddle keeps the selected size. The list starts 24px below the tab underline and fills the available height above the controls. The 25-avatar cast forms 10 single-avatar rows, three pairs, and three trios, mixed through the list, with at most three avatars per group. Every trio uses the same pyramid: one large avatar at 112% scale centered behind two equally sized smaller avatars at 72% scale, at the lower left and right. The front pair overlaps and partly covers the back avatar. A color-aware shuffle favors coordinated companions and distinct colors where bodies overlap, preserving each avatar's original color. Switching it off returns everyone to the original responsive grid. Faces and motions keep working; each new huddle shuffles the companions. Huddle starts off on page load and has its own row above body motions; controls remain below the scroll area.

Planning, Reading, Writing code, and Using tools are task toggles in the body animations row before Random. Facial actions have their own row. The body row uses the available page width and scrolls horizontally on narrow screens; new actions never wrap onto another row. Planning draws a blue blueprint outline, room partitions, and dimensions one line segment at a time before inspecting the completed design, Reading starts with a slightly downward gaze and lowers its gaze line by line over a large upright dog-eared document with static gray lines, Writing code types into a small editor with a pondering pause, and Using tools slowly rotates a gear at a constant speed, pauses while the avatar inspects it, then resumes at the same speed. Click the selected task again to stop, switch directly to another task, or select a facial/body action. Tasks resume automatic facial cycling only if the session was already automatic. Props are enlarged for 40–48px icons. Document panels stay upright and still while the avatar gently pitches down through the scan. The code snippet stays dark in both themes with light syntax strokes; the blueprint stays blue in both themes, and the page/gear use primary avatar colors. Random independently deals the eight gestures and four tasks across the cast. Random tasks play one cycle and fade out; direct task toggles keep looping. Random preserves automatic/manual facial mode, cancels on hide, and supports continuous reshuffles. Celebration hop was removed. Reduced motion shows static task poses.

The **New Scenes** tab organizes 41 original ink illustrations into seven single-topic sections: **Automation**, **Agent Factory**, **Workflows**, **Planning**, **Delivery**, **Content**, and **Communication**. Automation has six, Agent Factory nine, Workflows two, Planning and Delivery eight each, and Content and Communication four each, numbered 01–41. Agent Factory retains Idea Factory 07 and moves Release Crew to 08; seven new input→factory→output scenes use three related buildings and sideways conveyors. Build House turns briefs into features, data into reports and documents into answers. Transformation Works repairs code and builds interfaces from wireframes. Assembly Hall tests builds and integrates contributions. Factories are ink/surface; inputs and outputs carry accent. Idea Factory keeps its established concept with taller walls, a larger doorway and the shared side belts, plus paired pistons and puffs; Release Crew keeps its recognizable rocket silhouette, now assembled by two robotic arms on a low circular pad. See [concepts](docs/AGENT_FACTORY_CONCEPTS.md) and [research](docs/AGENT_FACTORY_RESEARCH.md). Factory artwork displays 15% larger within each square. Decorative ground strokes and the standalone Omnitars gallery remain deleted. The left rail has ALL CAPS section shortcuts below “Sections”; jumps open collapsed destinations, scroll only the artwork and preserve the tab route. The **New Scenes Animated** tab uses the same 41-cell catalog: all nine current Factory scenes replace the previous Factory selection, alongside six Automation animations. Other 26 squares remain empty.

The page header, left rail, and global settings stay in place while illustrations scroll independently. Header height is measured on resize, including when tabs wrap. Every section has a title-only collapse button, a divider, centered artwork, and grid/column support; sections start expanded. Both New Scenes and New Scenes Animated offer square sizes 160, 200, 240, 320, 400 and 480px (default 240px, grid). The desktop grid shows three illustrations in a row with 224px between columns, reducing to two columns below 960px and one below 640px; column view always stays single-column. Cards have no enclosing border; subtle vertical dividers sit midway between neighboring squares, with none after the final column or in single-column layouts.

Every illustration in every section has a soft organic backdrop with an accent radial gradient fading from 1% opacity at the center through 3% midway to 8% at the edge. Every scene has its own stable blob shape, scaled to 118.8%; theme, size, or accent changes retain that silhouette and keep foreground objects opaque. A global Backdrop switch, on by default, hides only these background paths. All future new scenes follow this backdrop rule.

The centered global toolbar has ten accent color squares and independent **Light stroke** / **Dark stroke** sliders. Accent colors apply only to fills; contours and line details always use ink. Light strokes start at 1.8, dark strokes at a lighter 1.0. Size, palette, weight, theme, and grid/column settings apply to every section. They retain the SVGs when changed, survive section jumps, and preserve selections across tab changes. Opaque foreground silhouettes hide rear details, and each scene keeps its own artistic angle. Human figures use coherent anatomical connections; containers have consistent rims, inner walls, and recessed floors.

New drawings require per-cell feedback from the user-designated Illustration Review Agent, followed by redraws and another review of the revised output. `node scripts/render-ink-review.mjs --output outputs/new-scenes/review-v1 --sharp-module /path/to/installed/sharp` writes labeled per-section light/dark contact sheets, individual 160px/240px PNGs, and a manifest with source hashes. Preserve each review version so feedback can be tied to the actual drawing. The current 41-scene snapshot is recorded in `docs/ILLUSTRATION_REVIEW.md` and `docs/illustration-reviews/approved.json`; after exporting, `node scripts/check-ink-review.mjs` rejects drawings whose hashes no longer match approval. Cards show their numbered titles 20px below the artwork, with no repeated material caption below.

The editable React drawings live in `src/new-scenes/illustrations/`. Run `node scripts/export-ink-scenes.mjs` to export standalone SVGs and `catalog.json` under `outputs/new-scenes/`. The catalog includes semantic group IDs, original scene prompts, and product-feature keywords for extending the library. The project-local `.agents/skills/themed-ink-scenes/` skill provides the drawing grammar and a local PNG renderer, including `--light-stroke-width` and `--dark-stroke-width`. After exporting, run `node scripts/check-ink-occlusion.mjs --sharp-module /path/to/installed/sharp` for targeted raster checks of foreground masking in both themes.

## Build and verify

**New Scenes Animated**, beside New Scenes, provides all six Automation studies at `#/new-scenes-animated`, defaulting to **320px** squares. Each has only Replay, a quick parallel entrance, and repeating action/reaction sequences using the existing illustration geometry. Accent foreground objects gently bounce; clock minute hands share slow discrete ticks. Other groups remain empty and scene notes are omitted. See [motion sources and verification](docs/NEW_SCENES_ANIMATED.md) and the [project-local motion skill](.agents/skills/animate-ink-scenes/SKILL.md).

Python 3 is required for regeneration and builds; it uses only the standard library.

```sh
npm run build
npm run preview
npm test
npm run check:animations
```

`dist/` is the deployable static app. Serve it over HTTP using Vite preview or a static host. The build uses relative asset URLs and keeps media in separate local files. Do not open `dist/index.html` through `file://` and expect browser ES modules to load.

`npm test` verifies React-rendered markup, controls, source media fidelity, SVG identities, color-aware Huddle grouping and responsive layout, all four task activities, their handoffs and interruption, and controller cleanup/remount behavior. The animation harness adds exact pose, ground contact, deadline, interruption, reduced-motion, and automatic/manual face checks. SVG visual proofs were also inspected for light/dark materials and facial contrast. These checks do not claim a browser end-to-end pass. Use local tests and source review; browser-based checks are disabled by user preference unless explicitly requested again.

## Source map

| Location | Responsibility |
| --- | --- |
| `src/App.jsx` | Accessible tabs, theme, historical Images, and section visibility |
| `src/components/FlatStudio.jsx` | Stable SVG cards, React controls, package integration and Huddle lifecycle |
| `src/components/SegmentedControl.jsx` | Reusable keyboard-accessible radio segments |
| `src/components/RotationGallery.jsx` | Click-to-play videos and cancellation of pending playback |
| `src/components/GlowingOrbStudio.jsx`, `src/orb/` | Orb variant/state controls, SVG lighting, pure motion samples, and gallery lifecycle |
| `packages/scenes/src/hairline/` | Scene kernel: isometric camera, rounded solids, one clock, playback pausing, avatars in scenes, motion tokens |
| `packages/scenes/src/scenes/` | The 12 scenes, each a `<Name>Scene.tsx` plus its helper folder |
| `packages/scenes/src/ScenesGallery.tsx`, `src/review/` | Scenes tab grid and the frozen-frame review page (`?view=scene-review`) |
| `packages/scenes/docs/` | Motion-language spec, best practices, reviewer rubric, polish brief and open items |
| `packages/react/src/runtime/` | Canonical animation engine, expressions, shared scheduling, and group commands |
| `packages/react/src/Omnitar.jsx` | Reusable instance rendering, scoped props, SSR IDs, lifecycle, and refs |
| `src/avatar/controller.js` | Compatibility re-export of the package engine |
| `packages/react/src/avatars/` | Generated individually importable character definitions |
| `src/avatar/huddle.js` | Responsive group layout, overlap, smooth toggling, and resize/animation cleanup |
| `src/styles.css` | Shared page/header/theme styling for React and standalone output |
| `work/flat-avatar/avatar.css` | Canonical avatar/material/control styling |
| `work/flat-avatar/build_markup.py` | Shape catalog, trusted SVG markup, procedural material definitions |
| `work/flat-avatar/star-points.json`, `preview.svg` | Approved Otto contour and neutral face source |
| `work/character-baseline.json` | Current values and cast/product metadata |
| `scripts/generate_assets.py` | Generates catalog, avatar CSS, legacy adapters, and local media copies |
| `public/media/` | Original PNG/WebM media, preserved byte-for-byte |
| `src/avatar/catalog.generated.json` | Generated trusted SVG templates and gallery/control metadata |

React manages the UI; each package instance owns its live SVG attributes while one shared scheduler per document drives animation without React re-rendering at frame rate. There is no iframe or embedded legacy page. The only HTML injection is the locally generated, trusted SVG template for each avatar; do not pass user-provided markup through that path.

Edit the canonical sources, then run `npm run generate`. Do not hand-edit `catalog.generated.json`, `src/avatar/avatar.css`, `work/flat-avatar/avatar.html`, or the generated legacy JS adapters. The source SVGs remain mounted when theme, size, material, or facial selection changes.

The detailed SVG catalog includes the entire cast and procedural fleece, so the complete Studio bundle is larger than a single-avatar consumer bundle. Vite may report its chunk-size advisory. The historical PNG/WebM files remain separate and use lazy image loading / video `preload="none"`.

## Design knowledge and future-agent handoff

Read [the complete animation guide](docs/SVG_AVATAR_ANIMATION.md) and [AGENTS.md](AGENTS.md) before making changes. The guide records exact coordinates, timing, projection math, contour matching, ground anchoring, interruption rules, materials, rejected experiments, and lessons learned.

The approved finishes are Flat, Felt, Satin, and Ghostly. Ghostly retains a clear center and diffused colored edges, with primary-colored eyes, mouth, and eyebrows in both themes under the default Dark eyes selection. Light eyes explicitly shows white eyes at 1.3× and hides eyebrows and the mouth. Glossy and white reflection ellipses remain removed.

## Production integration

The extracted **`@omnitar/react`** workspace is the reusable package. OMNI STUDIO now consumes its `Omnitar` and `OmnitarGroup` components. The root app keeps controls, Huddle, and historical media; the library ships only the SVG components, animation runtime, individually importable avatars, CSS, and TypeScript declarations. React 19 is the only runtime peer dependency.

```sh
npm run pack:library
npm run check:package
# In another React 19 project:
npm install /path/to/omnitar-react-0.1.0.tgz
```

The archive is written to `outputs/omnitar-react-0.1.0.tgz`. See [the package API and integration guide](packages/react/README.md) and [the runnable consumer example](examples/react-consumer/README.md). Registry publishing is not part of these commands.

```jsx
import { Omnitar } from '@omnitar/react';
import { otto } from '@omnitar/react/avatars/otto';
import '@omnitar/react/styles.css';

<Omnitar avatar={otto} size={48} activity="reading" material="felt" />
```

`npm run check:package` installs the actual archive into an isolated offline fixture, checks public TypeScript declarations and CSS inclusion, and verifies that an Otto-only bundle excludes every other character and the historical gallery. Node/DOM lifecycle tests cover independent duplicates, live prop changes, group commands, mounting, cleanup, SSR hydration, visibility, and reduced motion. No browser runner is used.

## Standalone export and source package

```sh
npm run build:standalone
npm run package
```

The first command writes `outputs/avatar-progression.html`, preserving the original offline gallery workflow. It uses the same engine and geometry as React. The second builds the app and writes `outputs/avatar-studio-react.zip` with source, local media, tests, and the handoff guide. The ZIP excludes `node_modules`, transient previews, and historical Blender work. In an unpacked source package, `public/media` supplies the media for future builds and standalone exports.

Git includes the React sources, animation and geometry generators, tests, documentation, and all 19 finished gallery media files in `public/media`. Generated exports, library build output, dependency folders, preview frames, and scratch copies are ignored. A fresh clone can regenerate the standalone HTML from `public/media` using the command above.

Historical Blender rendering and verification scripts are retained under `work/` for reference, alongside their small JSON configuration files. They are separate from the React app and may require Blender, optional image libraries, and the original local reference paths. The React app and its builds do not require those tools or references. Backup snapshots of superseded SVG implementations are not published.

## Manual acceptance check

1. Open the app: confirm 96px avatars begin varied face cycles, with no jumping or video autoplay.
2. Resize the window and select small/large sizes: confirm the centered grid reflows with 80px gaps and controls remain reachable.
3. Select Ghostly in both themes: verify primary-colored facial details, transparent centers, soft colored rims, and no white reflection arcs. Orbit's hole stays clear.
4. Select Happy, Focused, Reassure, or Look: all avatars synchronize smoothly. Expressions reset after five seconds; Look finishes its observing sequence. Automatic faces remain off until reload.
5. Try Jump, Bounce, Enter up, and Vertical spin; interrupt them with another motion. Check smooth handoff, grounded landings, eye closure, and exact restoration.
6. Visit Rotations, click Play, then change tabs: playback pauses. Return to Flat: automatic faces resume only if still in automatic mode.
7. Try all four tasks and switch directly between them: inspect the blue blueprint, upright reading document, dark typing editor, and rotating/pausing gear. Face/body controls release the task. Resize or enable Huddle; SVGs and task state persist, and the body control row scrolls horizontally instead of wrapping.
8. Enable reduced motion in the OS/browser: automatic faces become static and body gestures are suppressed. Named faces and keyboard controls remain usable.
