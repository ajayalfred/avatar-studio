![Omnitar Studio avatar collection](docs/images/avatar-studio.png)

# Omnitar Studio

A local React app for 25 animated SVG avatars, four procedural materials, and the historical image/rotation gallery. No backend, API key, image service, or external media host is required.

## Run

Requires Node.js 22+ and npm. The generated SVG catalog is included.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The default is Flat 2D, 96px, light mode, Flat material, and independent automatic facial cycles. Clicking any named face synchronizes the cast and stops automatic faces until reload. Body motions and rotation videos play only on click.

Huddle toggles a centered, narrow, vertically scrolling chat-style list with one left-aligned avatar/group per row, 12px of space above and below, and gray dividers. The studio stays full-width and its controls remain centered. It automatically selects 48px on entry; size controls remain usable, and leaving Huddle keeps the selected size. The list starts 24px below the tab underline and fills the available height above the controls. The 25-avatar cast forms 10 single-avatar rows, three pairs, and three trios, mixed through the list, with at most three avatars per group. Trios form triangles with a randomly upward- or downward-pointing tip; resizing preserves each triangle's direction. A color-aware shuffle favors coordinated companions and distinct colors where bodies overlap, preserving each avatar's original color. Switching it off returns everyone to the original responsive grid. Faces and motions keep working; each new huddle shuffles the companions. Huddle starts off on page load and has its own row above body motions; controls remain below the scroll area.

Planning, Reading, Writing code, and Using tools are task toggles in the body animations row before Random. Facial actions have their own row. The body row uses the available page width and scrolls horizontally on narrow screens; new actions never wrap onto another row. Planning draws a blue blueprint outline, room partitions, and dimensions one line segment at a time before inspecting the completed design, Reading starts with a slightly downward gaze and lowers its gaze line by line over a large upright dog-eared document with static gray lines, Writing code types into a small editor with a pondering pause, and Using tools slowly rotates a gear at a constant speed, pauses while the avatar inspects it, then resumes at the same speed. Click the selected task again to stop, switch directly to another task, or select a facial/body action. Tasks resume automatic facial cycling only if the session was already automatic. Props are enlarged for 40–48px icons. Document panels stay upright and still while the avatar gently pitches down through the scan. The code snippet stays dark in both themes with light syntax strokes; the blueprint stays blue in both themes, and the page/gear use primary avatar colors. Random independently deals the eight gestures and four tasks across the cast. Random tasks play one cycle and fade out; direct task toggles keep looping. Random preserves automatic/manual facial mode, cancels on hide, and supports continuous reshuffles. Celebration hop was removed. Reduced motion shows static task poses.

## Build and verify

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
| `src/components/FlatStudio.jsx` | Stable SVG cards, React controls, controller lifecycle |
| `src/components/SegmentedControl.jsx` | Reusable keyboard-accessible radio segments |
| `src/components/RotationGallery.jsx` | Click-to-play videos and cancellation of pending playback |
| `src/avatar/controller.js` | Canonical animation engine; pure time sampling and SVG updates |
| `src/avatar/expressions.js` | Canonical facial geometry, morph targets, resolutions, and orbital tracks |
| `src/avatar/huddle.js` | Responsive group layout, overlap, smooth toggling, and resize/animation cleanup |
| `src/styles.css` | Shared page/header/theme styling for React and standalone output |
| `work/flat-avatar/avatar.css` | Canonical avatar/material/control styling |
| `work/flat-avatar/build_markup.py` | Shape catalog, trusted SVG markup, procedural material definitions |
| `work/flat-avatar/star-points.json`, `preview.svg` | Approved Otto contour and neutral face source |
| `work/character-baseline.json` | Current values and cast/product metadata |
| `scripts/generate_assets.py` | Generates catalog, avatar CSS, legacy adapters, and local media copies |
| `public/media/` | Original PNG/WebM media, preserved byte-for-byte |
| `src/avatar/catalog.generated.json` | Generated trusted SVG templates and gallery/control metadata |

React manages the UI, while one scoped controller updates SVG attributes without React re-rendering at frame rate. There is no iframe or embedded legacy page. The only HTML injection is the locally generated, trusted SVG template for each avatar; do not pass user-provided markup through that path.

Edit the canonical sources, then run `npm run generate`. Do not hand-edit `catalog.generated.json`, `src/avatar/avatar.css`, `work/flat-avatar/avatar.html`, or the generated legacy JS adapters. The source SVGs remain mounted when theme, size, material, or facial selection changes.

The SVG catalog is detailed and currently contributes about 1.3 MB of minified JavaScript (roughly 290 KB compressed for the initial complete app). Vite may report its chunk-size advisory. The historical PNG/WebM files remain separate and use lazy image loading / video `preload="none"`.

## Design knowledge and future-agent handoff

Read [the complete animation guide](docs/SVG_AVATAR_ANIMATION.md) and [AGENTS.md](AGENTS.md) before making changes. The guide records exact coordinates, timing, projection math, contour matching, ground anchoring, interruption rules, materials, rejected experiments, and lessons learned.

The approved finishes are Flat, Felt, Satin, and Ghostly. Ghostly retains a clear center and diffused colored edges, with primary-colored eyes, mouth, and eyebrows in both light and dark mode. Glossy, white Ghostly faces, and white reflection ellipses were removed by request.

## Production integration

For an interactive React product, the recommended delivery is a small component library containing the inline SVG templates, shared controller/expression engine, and material CSS. The component API should select avatar, size, activity, expression, motion, texture, and theme. This is the recommended integration format; the current source ZIP packages the Studio app, not an extracted component library.

A plain SVG file exports the vector artwork but does not carry the controller-driven morphs, blinking, activity sequencing, or interruption behavior. An SVG containing scripts is not a reliable `<img>` asset because image embedding disables its scripts. Use static SVGs for stills; use the component and animation runtime for the full interactive avatars. When extracting the library, namespace SVG IDs per mounted instance, support many copies of the same avatar, retain visibility/reduced-motion handling, and exclude the Studio controls and historical gallery media.

## Standalone export and source package

```sh
npm run build:standalone
npm run package
```

The first command writes `outputs/avatar-progression.html`, preserving the original offline gallery workflow. It uses the same engine and geometry as React. The second builds the app and writes `outputs/avatar-studio-react.zip` with source, local media, tests, and the handoff guide. The ZIP excludes `node_modules`, transient previews, and historical Blender work. In an unpacked source package, `public/media` supplies the media for future builds and standalone exports.

Git includes the React sources, animation and geometry generators, tests, documentation, and all 19 finished gallery media files in `public/media`. Generated exports, dependency folders, preview frames, and scratch copies are ignored. A fresh clone can regenerate the standalone HTML from `public/media` using the command above.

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
