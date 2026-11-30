# SVG avatar animation: design and engineering handoff

This guide records the approved Omnitar Studio system and the reasoning behind it. Read it before changing shapes, faces, motion, materials, or playback. It documents the current design; historical experiments are not a backlog.

## Start here

- `AGENTS.md` identifies the current sources and verification commands.
- The React app lives in `src/`. Its animation controller owns SVG attributes; React owns UI state and lifecycle.
- Canonical animation code is `packages/react/src/runtime/controller.js` and `packages/react/src/runtime/expressions.js`; the original `src/avatar/` entry points are compatibility re-exports. `scripts/generate_assets.py` emits legacy adapters from those exact modules so the standalone export and old regression harness do not become a competing implementation. Run `npm run generate` after editing canonical sources.
- `work/flat-avatar/build_markup.py`, `star-points.json`, and `preview.svg` define the geometry and procedural materials. The original `preview.svg` is a neutral source, not an output preview. Never overwrite it with a generated frame.
- `work/character-baseline.json` records detailed approved values. The current size default is **96px**, and the grid is responsive with **up to seven columns**. Prefer current source and this guide if a historical description conflicts.
- `outputs/avatar-progression.html` is the preserved standalone gallery. Never print the entire file: it embeds roughly 41 MB of historical media.
- `public/media/` contains the published finished media; preserve their order and pixels. Original local copies also live under `outputs/avatar-progression/` and `outputs/avatar-rotations/`. Exports can be regenerated without those local output folders.

## Product contract

Omnitar Studio is a restrained, friendly character system for a serious developer tool. Its appeal comes from clear silhouettes, simple faces, pauses, anticipation, and continuity. Avoid exaggerated anger, sadness, decorative emojis, or extra facial anatomy. The four approved task activities introduce a temporary blue blueprint, a page, an editor, and a processing gear; task props should be simple, purposeful, and legible at 48px.

Four Studio tabs are available: Images, 360° rotation, Flat 2D, and Glowing orb agent. Flat 2D opens by default. Historical Images contains 16 cards; Rotations contains only completed cards 1, 5, and 6. Videos play only after clicking Play and pause on tab exit or hiding. Do not resume the canceled Blender rotations.

Page defaults: light `#f7f7f7`, dark `#1c1c1c`, 96px avatars, Satin material. The centered header title uses regular weight. Controls use neutral gray, transparent backgrounds, visible keyboard focus, and accessible tab/radio semantics. Size choices are 40, 48, 64, 80, 96, 112, 128, 144, and 160px. Defaults reset on reload.

The avatar grid has up to seven columns and 80px gaps. It reflows with viewport width and selected size, centers the complete group, and retains a minimum 80px label cell. Avatar size is the complete SVG canvas, not the exact colored silhouette. Keep controls below the grid and accessible on short/narrow screens.

### Glowing orb agent study

The separate Glowing orb agent tab presents four luminous variants: Azure (blue), Mint (sea glass), Lilac (lavender), and Ember (warm peach). Each has a bright radial core, a softly diffused colored halo, dark oval eyes, sparse floating dust, and no mouth or eyebrows. Show a large selected preview, keyboard-accessible variant and state controls using the shared `SegmentedControl`, and six smaller previews that loop independently. Theme changes recolor the page while the luminous cores keep their colors. Keep the four-item header usable on narrow screens with a scrolling tab strip.

Auto cycles all six states: Idle (7.8s figure-eight with gaze following travel), Listening (6s close hover and glow pulse), Thinking (7.2s small circle, upward gaze, exactly three orbiting motes), Done (5.6s dip, flying loop, sparks and happy eyes), Needs you (6.4s sway, wider eyes, expanding rings), and Paused (7s lower, dimmer breathing pose with closed eyes). Direct state selections loop. Blend selected-state handoffs over 520ms and automatic handoffs over 600ms; preserve the current SVG and pose when changing variant. Each orb owns its blink deadline, with paired eyes and independently staggered blinks. One gallery RAF advances the clock and paints SVG attributes; React owns selected variant/state. Freeze active time on hidden document/tab exit; retain selections on return. Reduced motion shows representative static states with no RAF. Teardown/StrictMode remove the RAF and visibility/media listeners. Verify with local Node/JSDOM tests and Sharp SVG renders, without browser checks.

This Studio study lives in `src/orb/` and `src/components/GlowingOrbStudio.jsx`. It is outside the `@omnitar/react` package and historical standalone export; it does not change Flat 2D geometry, materials or playback.

### Idle bounce and ground surface

Every avatar floats above the same invisible horizontal surface at Y=360 in its 400-unit SVG canvas. A separate `elevation` group shifts the original character and its upright task props together so every silhouette's resting lowest point is Y=296, leaving 64 units of clearance (15.36px at the default 96px size). Preserve original contour dimensions and the character controller's local ground anchoring. The liquid entrance's changing pool baseline is normalized to the same clearance; it must not move the shadow's floor down. This presentation offset supersedes the old absolute canvas placement of the entrance pool while preserving its local contour and timing.

Idle playback continuously lifts and lowers the avatar through another 0–20 units (4.8px of travel at 96px) over a 3-second cycle, like a gently floating ghost. Give every instance its own phase, including duplicate characters, while retaining the same 3-second duration. Ease in over 1200ms after activation or a completed gesture. Keep scale at 1: idle is a smooth rise and fall, not autoplay of the named Bounce gesture. Automatic and named faces do not stop it. Explicit gestures take over the local body pose and settle before idle fades back in. Do not reset the other avatars' idle clocks when one gesture finishes.

The ground shadow is a neutral black radial gradient that fades fully to transparent, with a broad faint penumbra and an 8-by-5-unit Gaussian diffusion filter. Give the oval a wide footprint and a slightly more forward-facing plane so it spreads toward the viewer. Keep it outside the elevation/character groups and behind the artwork. Its center Y stays at 360 for every shape and state. Derive its horizontal center and footprint from the live projected silhouette after yaw, tilt, scale, liquid formation, and vortex morphing. The horizontal radius is 64% of the silhouette width plus 56% of its distance from the surface; depth radius is 10% of silhouette width plus 22% of clearance. Base group opacity is .25 in light mode and .5 in dark mode, then height attenuation lightens the live ellipse. Increasing the lowest point's distance from the fixed surface spreads the shadow and lowers its opacity; landing and squash tighten or widen the contact footprint appropriately. Sideways travel moves it horizontally. Preserve soft edges in both themes and all four materials; never add white reflection ellipses. The existing shared RAF owns all changes, with no CSS animation loop, extra timers, or per-avatar RAF. Hide/tab exit/teardown reset the pose and shadow; reduced motion retains the same floating clearance and a static diffused shadow without idle animation.

### Costumes

Costumes shares a centered, horizontally scrollable row with Eyes after facial actions and before Size. The first choice is a `Santa hat` toggle with `aria-pressed`, off on page load. Clicking again removes it. Keep costume selection independent of facial mode, body gestures, task selection, material, theme, size, and Huddle; retain it across tab/visibility suspension. Costume changes must not remount artwork, restart clocks, renew expression deadlines, or stop tasks. React owns the selected costume. The public component accepts `costume="santa-hat"` or `null`; the standalone toggle uses the same scoped CSS and canonical runtime.

Generate the red cap, curved white brim, and white pom-pom from `work/flat-avatar/build_markup.py`. Each instance owns its gradient and hat group IDs. Position the brim over the upper 14% crown band, centered between its left/right bounds, with width clamped to 38–78% of the silhouette width. The brim origin sits at the top plus at most 24 units; the hat uses a 180-unit reference width. Recompute that attachment from the live projected outer contour, including Look, task pitch, and the temporary vortex. The hat lives inside `character` above the face/material layers, inheriting float, jump, tilt, yaw, scale, and elevation. Keep its red and warm-white colors across all four materials and both themes; it does not recolor Ghostly facial details or become part of the body clipping/shadow geometry. During Enter up, use the character's arrival-face weight so a hat does not float above the unformed pool. Reduced motion keeps a static fitted hat without another animation loop. Reserve 35% of canvas size above Studio's grid/list when the costume is enabled so the crown accessory has room to overflow.

Otto alone uses a 65% taller red cap and a lower brim that sits just above its brows, covering the pointed upper head. Override its brim attachment to the contour top plus 28% of its live height, capped at 80 units; preserve the fitted width. Lift the round pom-pom to meet the taller cap without stretching it. Other avatars retain their original hat proportions and attachment.

### Eyes

The Eyes label and Dark/Light segmented radio control sit inline beside Costumes, using the same label and button styling. Keep both groups on one centered line and scroll horizontally when needed. Dark is selected on load and preserves the existing complete face, including Ghostly's primary-colored features. Light makes both eyes white, scales each eye to 1.3× around its own live bounding-box center, and hides both eyebrows, the mouth, tongue, tongue mark, and teeth across every theme/material, including Ghostly. Use a scoped CSS transform with `transform-box: fill-box` and centered origin so animated feature positions and source contours stay intact. Change appearance with scoped CSS via the public `eyes="dark" | "light"` prop; preserve live SVGs, body/material/shadow geometry, expression deadlines, independent blinks, tasks and all animation timing. Other controls and visibility/tab suspension retain the selection; returning to Dark restores the current animated eyebrows and mouth. No additional clocks or animation state.

### Huddle layout

Huddle is an off-by-default `aria-pressed` toggle in its own centered row above the body motions. It is a layout state, not a gesture and not a Random candidate. Groups contain at most three avatars: the 25-avatar cast forms 10 single-avatar rows, three pairs, and three trios, mixed through the list. Do not restore groups of four. Every trio forms the same pyramid: one 112%-scale avatar centered at the back, with two equally sized 72%-scale avatars at the lower left and right, both always in front. Do not randomize orientation. Individual labels fade while huddled; SVG accessible names remain available. Switching off restores the original grid order, size, and spacing.

Huddle presents a single vertical column like a sidebar chat list, up to 360px wide. Keep the studio full-width: its parent is a horizontal flex container, so retain its flex growth rather than letting it shrink to its contents. Center the scroll container and action controls on the page; left alignment applies only to avatar groups inside the list rows. Entering Huddle selects 48px and updates the size segments in React and standalone controls. Size controls remain available; leaving Huddle keeps the current size, and the next toggle-on selects 48px again. Put one group in each compact row, aligned to a shared 16px left inset, with a neutral gray horizontal divider at each row boundary. Fit each row to its avatar/group canvas bounds plus exactly 12px above and 12px below. Singles have height `avatar size + 24px` (72px at the 48px entry size); pairs and trios use taller rows to preserve their poses and the same vertical padding. Compute divider positions from these individual row boundaries rather than repeating a uniform row height. Huddled cards use the avatar canvas width rather than the regular grid's 80px minimum label width.

Start the scroll container 24px below the tab underline: the header's 12px bottom margin plus 12px top padding on the huddled studio. Remove vertical auto margins. Size the studio to the viewport height below its document position, with 12px bottom page padding and a 240px minimum for short screens. Let the scroll region flex to fill the space above the controls; keep its 96px minimum and allow page scrolling on short screens so controls remain accessible. Recalculate on viewport/header position changes, compensating for page scroll rather than inflating the height. Use the theme's neutral line color so dividers remain subdued in dark mode. The scroll area is a labeled, keyboard-focusable region. Keep the action controls outside it and below the list. Switching off restores the responsive grid and removes the fixed height.

`src/avatar/huddle.js` moves and scales existing card containers, never reparents or replaces SVGs. Capture the current displayed positions and scales before cancelling an interrupted transition, apply the layout state, then measure the sidebar's new width and animate to the new layout over 800ms. Scale cards about their top-left origin, outside the SVG body/face transforms. Group membership and the fixed pyramid survive size/viewport changes and tab changes; a fresh toggle-on reshuffles companions. ResizeObserver recalculates positions and divider spacing from scaled canvas bounds. Preserve scroll position on resize; toggle-on and toggle-off start at the top. Body gestures, automatic/manual faces, texture, and theme stay independent. Reduced motion applies the final layout immediately. Cleanup cancels layout animations and RAF, disconnects the observer, removes listeners, and clears layout/divider styles. The standalone export uses a generated adapter from the same source.

Huddle uses each card's `data-avatar-color`, sourced from its original primary color in React and standalone markup. It scores 192 shuffled groupings using OKLab color separation and hue harmony, then chooses randomly among up to eight strong candidates within 0.5 of the best total score. Favor related or complementary pairs and two related colors plus an accent for trios. Strongly penalize duplicate and near-duplicate colors. Try every seating order within each group to put the most distinct colors along touching edges; all three triangle edges contribute, with the slightly wider base weighted less. This is an aesthetic preference, not a recoloring operation or a fixed companion list. Preserve variety, every avatar, and the one-to-three group limit.

Pairs retain their sizes and slightly looser spacing, with centers at X -0.31 and +0.31 of the avatar canvas width. Trio front centers sit at X -0.27 and +0.27, Y +0.12, each at 0.72 scale; the large back center sits at X 0, Y -0.30, at 1.12 scale. The front pair overlaps the lower portion of the back avatar, partially obscuring it. Seating index 1 is always the large back avatar, retaining color-aware seating. Small offsets and 6 to 7 degrees of leaning retain the cozy feel. Left-align the complete scaled group within its list row and compress horizontal offsets on narrow screens to prevent overflow. Fit each row to its scaled canvas bounds plus 12px above and below. The regular grid's 80px spacing is independent of huddle overlap and list rows.

### Cast and primary colors

| Shape key | Name | Primary color |
| --- | --- | --- |
| starfish | Otto | `#ED50A2` |
| circle | Pip | `#B1D357` |
| blob | Blob | `#D75394` |
| squircle | Squircle | `#6F5CAA` |
| mochi | Mochi | `#D8CB56` |
| rounded-diamond | Gemma | `#71BD5A` |
| teardrop | Dewey | `#6EC8E3` |
| bean | Bean | `#F3B445` |
| cloud | Nimbus | `#71C6C1` |
| four-petal-flower | Clover | `#9762A9` |
| soft-hexagon | Hugo | `#D8CB56` |
| ring | Orbit | `#D75394` |
| rounded-triangle | Tilda | `#6EC8E3` |
| beveled-rectangle | Brio | `#D45954` |
| tall-hexagon | Felix | `#4B74B9` |
| rounded-polygon | Koda | `#69C9E2` |
| capsule | Milo | `#E7D74D` |
| soft-ticket | Margo | `#CB62A5` |
| stamp | Penny | `#6EA9DD` |
| asymmetric-triangle | Ziggy | `#71C6C1` |
| sun | Sol | `#F3B445` |
| butterfly | Bibi | `#AA79D6` |
| three-arm-octopus | Echo | `#62C7B6` |
| fan | Faye | `#EE9273` |
| wavy-cushion | Puff | `#879CD9` |

There are 25 shapes. Margo is a soft ticket with one shallow scoop per side. Bibi (butterfly), Echo (three-arm octopus), Faye (fan), and Puff (wavy cushion) are added for review; keep them until the user decides which to retain. Echo has a rounded head and exactly three soft lower arms; do not restore the speech-bubble tail. Puff uses broad shallow waves with a smooth continuous contour rather than small uneven edge bumps, with a deeper inward curve at the center of each side. These silhouettes inherit the standard face, materials, and animation engine. Their default poses have no accessories; explicit task activities can introduce their approved temporary props. Rumi and Tapered triangle were deleted. Preserve Blob, Bean, Mochi, and Squircle as names. Otto has five rounded arms, slight asymmetry, and a 0.95 vertical geometry scale. Do not replace it with a generic symmetric five-point star. Stamp notches and Sun rays are sparse and generously rounded.

## Geometry and face construction

Use a `400 × 400` SVG viewBox. Character origin is translated to `(200,205)`; local body points are approximately centered on `(0,0)`. Render contours as smooth closed cubic paths. Ring includes an inner contour; use **both `fill-rule="evenodd"` and `clip-rule="evenodd"`**. A fill rule alone does not guarantee a clipping hole.

Orbit's oval cutout is 140 × 36 SVG units, centered at `(0,-75)`. Its top stays at Y=-93, preserving the original 22-unit pink band below the outer crown at Y=-115. Reduce opening height from its lower edge rather than thickening the upper band. The shallow, raised opening leaves more room for eyebrows, particularly against the dark background. Preserve its width and the outer silhouette when adjusting this clearance.

All SVG IDs must be unique across avatars. Prefix filters, gradients, patterns, clips, titles, and geometry references with the shape/instance identity. If multiple studios are embedded on one page, namespace by instance as well.

Neutral eyes are 28 × 50 SVG-unit capsules, centered at `(-28.618,6.469)` and `(31.382,6.469)`, with radius-14 caps and a 32-unit inner gap. The smile is the approved rounded U-like contour, with its 10-unit Y offset and a 5-unit rounded stroke. Neutral ink is `#19151d`. The 50-unit eye height retains radius-14 caps and uses a 22-unit straight stem, centered at the same Y position. Keep the neutral SVG eyes, expression capsule generator, and Look eye sampler consistent when changing this shared geometry.

Scale the complete face by 1.1 around `(1.382,24.3845)`. Compensate the eye clipping path by the inverse face scale, keeping it aligned with the body. Do not scale just the eyes or inadvertently enlarge the body mask.

Eyes, mouths, brows, and optional details are contour glyphs. Resample each contour to a consistent number of evenly spaced perimeter points (96 in the current implementation). Normalize winding and cyclic start index by matching the reference contour. Interpolate corresponding points; otherwise a pill may twist or cross itself while becoming an arch. Hidden secondary contours collapse to a point so all glyphs retain compatible structure.

Open-eye expressions preserve the full original eye size. Express attention through gaze, brows, mouth, and timing. Happy and closed-eye expressions deliberately bend the capsules into thick, rounded arches; they do not swap to thin chevrons. Wink closes one eye while keeping the other full size.

## The invisible sphere

The perceived turn is a 2.5D projection, not a rotating flat face sticker. The invisible sphere radius is **175 SVG units**, with local X center `1.382`.

For a point `(x,y)`, subtract the X center and compute `z = sqrt(max(0, r² - localX² - y²))`. Apply yaw, then pitch, to its 3D position. Project the resulting X/Y coordinates back into SVG. Preserve and inspect Z for front/back visibility.

Look uses different turn amounts on the same sphere:

- body: **8°**;
- eyes: **25°**;
- mouth: **22°**;
- shared control reference: 30°, with feature scales derived from these ratios.

The body follows less than the face. Emotion motion moves each feature's center around the sphere while preserving its contour size. Look can project the feature itself so it naturally narrows/disappears near the edge. Clip features when they rotate behind the body; hiding only a parent group is insufficient for every handoff case.

Large sphere radii and broad eye turns looked unnatural. Do not increase travel just to make a motion more noticeable. Preserve the approved Look sequence unless the user explicitly asks to redesign it.

### Look: observe the environment

Duration **5600ms**. Notice something up-right, scan up-left, inspect down-left, then down-right, and settle at center. Include actual holds between movements. The mouth softly moves between a small O and a thoughtful smile. Look temporarily relaxes brows and opens eyes even when invoked during another emotion. It does not morph Otto into a blob.

## Facial expressions and playback

Available buttons: Look, Happy, Curious, Focused, Thinking, Wink, Aha, Listening, Reassure. No Blink, Reset, Content, Proud, or facial Random button.

| Expression | Approved character and timing |
| --- | --- |
| Happy | Pills bend into rounded arches, face lifts, smile beams, a soft chuckle and small sway settle. 4400ms motion. |
| Curious | Full-size eyes, one raised right brow, small O; attentive up-right glance, then a smaller glance left. 4400ms. |
| Focused | Eyes lower and read short lines left-to-right, pause briefly, return left and descend. Gentle focused brows; no angry scowl. 4400ms. |
| Thinking | Uneven brows, pronounced up-left and up-right pondering holds. Off-center pursed mouth counters the gaze and resolves to a small satisfied smile. 4400ms. |
| Wink | Right eye closes into an approved arch; left eye stays full size. Small orbit and asymmetric smile; reopens in roughly 700ms. |
| Aha | Full-size eyes and raised brows lift over a small O, resolving to a knowing smile. 4400ms. |
| Listening | An attentive sideward gaze, subtly reacting brows, calm small smile, then center. 4400ms. |
| Reassure | Closed relaxed eyes and warm smile, both 8 SVG units higher than the previous version. Three successively softer facial nods on a 3000ms timeline. Body remains still; eyes reopen on reset. |

Every named emotion owns an absolute **5000ms deadline** and a **260ms** eased return. Motion duration and selection deadline are separate. Clicking another emotion or the same emotion starts a new deadline; body actions and tab/visibility changes must not extend it. Old timeout callbacks must not reset a newer selection. Look retains its independent 5600ms sequence.

### Automatic faces

On page load, each avatar independently cycles through Look plus all eight expressions. Deal an initial shuffled bag across the cast for visible variety. Each avatar then exhausts its own shuffled bag, avoiding immediate repetitions, with a 350–1000ms neutral pause between motions. Facial frame sampling must be the same for automatic and named playback.

Clicking any named facial action permanently switches that page session to synchronized manual facial playback. It blends from every avatar's current face and local orbital state. After the normal deadline they return to neutral; automatic cycling stays off until reload. Changing size, texture, theme, or body action does not change this mode.

Automatic faces suspend on hidden document/tab exit and resume only if still in automatic mode. Reduced motion starts with varied static faces, without an animation loop; named controls still synchronize and reset normally. React remount/StrictMode cleanup must not leave duplicate loops or timeouts.

### Blinking

Each avatar owns its own blink start, next deadline, and eyelid scale; never use one shared blink clock or scale across the cast. Both eyes on one avatar blink together. First automatic blink: independently randomized 1200–3000ms after activation or returning to the page. Subsequent intervals: independently randomized 2200–3200ms. Blink duration: 190ms. Facial selection defers each avatar's next blink by a separately randomized 1800–2800ms, so named faces still share their expression without synchronizing their blinks. Sample a fresh interval after every blink. The controller's shared RAF advances these local states without adding timers. Reset local blinks on hide, tab exit, destroy, and reduced-motion changes; reschedule them when playback resumes. Reduced motion suppresses automatic blinking. Preserve glyph `blinkable` weight, so already closed Happy/Reassure lids do not collapse unnaturally. No Blink button.

## Task activities

Planning, Reading, Writing code, and Using tools are off-by-default `aria-pressed` toggles in the body animations row, after the eight gestures and before Random. Facial actions have their own separate row. Both rows stay on one horizontal line, centered when they fit and horizontally scrollable when they do not; retain accessible movement/task/face group labels and keyboard access. Celebration hop is deleted.

Tasks remain absent from automatic face bags. Body Random includes all four tasks alongside the eight gestures. Clicking a task starts a continuing activity; clicking that same task again stops it. Clicking a different task immediately selects the new one, blends from the displayed face/body pose, and fades out the old prop over 320ms while the new prop enters over 420ms. A named facial action or body action ends the task. React owns selection via `onActivityChange`/`setActivity`; the existing controller RAF owns all live attributes. Standalone controls bind through `data-flat-activity` to the same API. No per-avatar timers or extra RAF loops. Random deals shuffled bags of all twelve choices independently across the cast. Each random task runs one full cycle, then fades out over 320ms and returns that avatar to its prior automatic/manual facial mode; directly selected tasks still loop. Local task state lives on `avatar.randomTask`, uses the same task sampler/prop renderer/RAF, and never selects a shared task button. Keep per-avatar incoming body/face state and outgoing props for continuous reshuffles and shared overrides. Short internal 120ms body handoffs unwind an interrupted gesture into a task without snapping its contour or eye closure. Capture the current base movement pose even when only a task is active, so switching to a gesture preserves the idle height. Hiding cancels random tasks without replaying them on return. Reduced motion shows static random task poses without a continuing clock. Named face/body/task actions replace local random tasks; retain named facial deadlines and independent blinks.

| Task | Approved sequence |
| --- | --- |
| Planning | 7200ms loop. A blue blueprint draws its outline (8–30%), internal partitions (36–57%), then dimension lines (62–72%). Within each stage, draw exactly one straight segment at a time; finish each before starting the next. Full-size eyes follow the drawing with a quiet forward lean. Inspect the finished plan with a small satisfied smile (80–90%), then fade the drawing over the final 6% before restarting. No checkmark; do not restore the block stack. |
| Reading | 6600ms three-line left-to-right scan. Start with the whole face looking slightly down (pitch -4 degrees), lower to -8 degrees on line two, then -12 degrees on line three. Eyes, mouth, and brows move together while preserving eye size. Keep short return-and-down movements, the interested understanding pause, 2.2-degree lean and 1.015 scale. The body slowly pitches down with the scan while the page stays still. The document has static neutral lines; do not restore highlighting. |
| Writing code | 6200ms loop. Type three indented strokes in short bursts into an editor with rounded code chevrons and a blinking cursor. Hold the text while eyes lift into a pondering pause, return to typing, then review. Use Focused and Thinking faces with full-size eyes. |
| Using tools | 5700ms loop. An eight-tooth rounded gear rotates at a slow constant speed of about 44 degrees/second during processing, pauses from 46% through 74% while the avatar inspects it, then resumes at exactly the same speed. Sample angle linearly from active elapsed time rather than easing between angle keyframes. A half-turn per loop is visually seamless with the eight-fold symmetric gear. The face moves from focused processing to an interested inspection and back. |

All open eyes retain the shared 28-by-50-unit capsules. Express activity through gaze, brows, mouth, body timing, and the prop. Task body transforms compose with the existing grounded body renderer; preserve every cast silhouette, material, blink, and layout identity. Starting a task clears the selected named face and its deadline while retaining whether the session was automatic or manual. Suspend local automatic faces during the task. On stop, resume independent cycles only if automatic mode was already enabled. Named face controls still switch the session to manual mode until reload.

Props are initially hidden SVG groups outside the character transform. Give every controller-owned group/path a per-avatar unique ID, including props, so local frame exporters can address them. Groups are decorative `aria-hidden` with pointer events disabled; buttons carry the accessible state. The document and gear use primary avatar colors with theme-aware surfaces. The blueprint stays blue (`#2866c4`, pale blue border/grid, white drawing, no completion check) in both themes. The gear has a large transparent center hole and eight broad rounded teeth, without the old wrench/nut assembly. The code snippet uses a fixed dark `#222631` panel and `#596276` border in both themes, with light lavender/mint/blue code strokes, mint chevrons, and an `#edf2fa` cursor. Ghostly face colors remain independent.

Reading's source page is 84 by 100 SVG units with a softly folded 24-unit upper-right corner, primary-color fold edges and a subtle translucent tint in both themes. It has static lines at Y 28, 49, and 70. It renders at 1.85 scale (155 by 185 units) at `(262,220)`. Planning's 104-by-104-unit blueprint uses 1.75 scale at `(262,222)`. The 112-by-104-unit code editor uses 1.65 scale at `(262,228)`. These panels are about 40% larger than the previous versions and always upright; remove the former 6-degree slant and page float. Allow their modest right-side SVG overflow (up to X≈447); at 48px it adds about 6px within the existing cell/row space. Do not shrink the artwork to accommodate overflow. Document activities shift the avatar 8 units left. All task accessories were moved 24 SVG units left to partially hide more of the right eye; preserve this intentional overlap. Only the avatar follows the downward scan: task face frames carry `taskPitch = pitch * 1.5`, blended through handoffs and projected with the body's existing 8/30 turn ratio. Preserve full-size eye contours. Do not apply the pitch to the document group.

Blueprint artwork has eleven separate straight paths: four outline edges, four interior partition segments, and three dimension strokes. Each path stores its stage, cumulative distance offset, and stage total (222, 104, 78 units). Use linear stage progress to advance one cumulative drawing distance, clamp each segment to its own range, then ease that segment independently. Each line gets a readable drawing interval and a gentle stop before the next begins. This prevents SVG dash patterns restarting on multiple subpaths and drawing separate boxes simultaneously. Use each segment's actual length for its dash array and controller-sampled dash offset; hide undrawn strokes to avoid round-cap dots and keep the subtle grid static. Actual lengths also render correctly in local rasterizers without `pathLength` support. The gear renders at 1.5 scale near `(244,252)` and rotates only its internal group about `(50,50)`. Generate its rounded eight-tooth outline with a 17-unit center hole; avoid fine teeth that disappear at 40px. Use a pure time-sampled angle so hidden/resumed, reduced-motion, and outgoing prop transitions remain deterministic.

Hide props and suspend animation on hidden document/tab exit. Retain the selected task and softly restart on return. Size, texture, theme, and Huddle changes preserve task selection and mounted SVG nodes. Reduced motion presents a static full-size task face and appropriate completed/waiting prop with no continuing RAF or cursor blink. Teardown hides all props, clears outgoing transitions, and cleans up the controller as usual.

## Body motions

Body actions are click-only. Shared buttons play the same motion on all avatars. Body Random independently deals all eight body gestures plus the four task activities and remains last in that row. Facial mode and deadlines remain independent.

| Motion | Contract |
| --- | --- |
| Enter up | 2000ms liquid birth, described below. |
| Jump | 1200ms; grounded crouch, push-off, 52-unit parabolic flight, cushioned landing, settle. Crouch Y scale 0.88; landing 0.84. |
| Bounce | 1400ms, four small hops of 38, 15, 8, and 4 units. Immediate springy start; no Jump-style first-hop anticipation. |
| Lean in | 1800ms; grows to 1.16×, moves forward with a six-degree tilt, pauses, eases home. |
| Hop back & return | 3000ms; three short backward hops to 0.92×, 0.84×, then 0.76×, followed by a fourth hop forward to default. Each has landing compression. Depth lift is 7, 14, then 21 units; flight arcs add 22, 22, 22, and 36 units. |
| Shuffle | 2400ms; three low sideways hops to offsets 34, 68, and 102 units, followed by a fourth hop home. Lift is 10, 8, 8, and 12 units, with ground contact and a cushioned final landing. |
| Jump & Spin | Uses **the same Jump sampler** and 1200ms trajectory. Turn only near the apex, approximately 34–66% of the action. |
| Vertical spin | 1800ms; shape winds into a broad-topped, tapered tornado and unwinds to its own exact silhouette. |

Deleted motions stay deleted: Celebration hop, Slide in, Float, settle, Nod, Peek, Wiggle, Pop in, standalone Spin, Spin back, Twirl. Wave was discussed, then explicitly canceled; do not add it.

### Ground contact and easing

Find each shape's own lowest contour point. During scale/tilt, recompute the transformed lowest point and translate to preserve the same implied ground. A shared fixed ground number makes differently shaped avatars float or penetrate the floor.

Scale X inversely with the square root of Y stretch to suggest volume preservation. Use eased anticipation and recovery; flight can follow `4*t*(1-t)`. Keyframes describe poses, not discrete jumps. Keep the start and end pose exact.

Rotation changes the lowest point and can introduce vertical bobbing. For airborne full turns, blend to a center pivot; do not continuously ground-anchor the rotating silhouette in midair. The original celebration was janky because angular/ground extrema changed abruptly. One continuous sinusoidal sway with a smooth envelope fixed it.

Spin variants close the eyes locally before/during the turn and reopen during settle. Do not overwrite the selected emotion globally. Back faces and invisible vortices hide facial features at both parent and feature levels.

### Vertical spin / tornado

Map the original contour to a soft tornado template, preserving correspondence. The template has a broad rounded crown, narrower base, traveling side waves, and three curved clipped wind bands. Full vortex occupies 28–72% of the action. Restore the original silhouette by 92%. Keep the vortex broad while rotating; simply scaling X through zero resembles a paper flip.

### Enter up / liquid birth

Start as a **208 × 34-unit** domed pool, bottom at SVG Y=390. The liquid swirls upward while the pool below steadily drains. As the rise begins, the **final shape forms from top to bottom**, following a moving soft reveal front. Do not hold a tall skinny drop and suddenly crossfade to the finished body.

Contour correspondence follows perimeter distance and normalized winding, so concave liquid necks survive on all shapes. Upper regions become exact final contour while the bottom is still flowing. Ring's hole emerges when its region forms. Wind bands stay inside the current fluid region and remain finite when interrupted.

Closed-eye face appears early during filling, from 46–60%. Eyes open during 80–95%. The liquid swirl uses 1.3 turns (`phase = t * π * 2.6`), 35% slower than the original; do not speed it up again. Finish with a small settle and exact restoration.

## Continuity and state composition

Separate body pose, base emotion, local automatic face, Look orbit, blink, spin eye closure, local task state, and material. Render by composing these layers rather than replacing the entire character.

When interrupted, capture the displayed pose and blend into the new pose over the handoff interval. For rotations, use the nearest equivalent angle instead of unwinding full revolutions. Preserve local morph amount/phase and face visibility during transitions out of Enter up or a tornado. Switching Random again must not teleport or snap a face.

Compute pure samples from normalized time. Do not increment positions every frame: that creates frame-rate dependence and makes interruption testing unreliable. One controller RAF can render the cast; independent per-avatar state does not require 25 timers/RAF loops.

For React, keep package sessions on stable SVG nodes and use the shared per-document scheduler. Memoize static avatar markup so UI re-renders do not replace live paths. Use an effect for creation/activation and a complete cleanup for RAF, timeouts, visibility listeners, media-query listeners, and any bound controls. Never evaluate the old standalone script against `document` on every React render. Never embed the entire legacy app in an iframe and call that a migration.

## Production delivery recommendation

The reusable `@omnitar/react` workspace is implemented under `packages/react`. Its components are now used by Studio. Build an installable archive with `npm run pack:library`; validate the actual archive with `npm run check:package`. See `packages/react/README.md` for the public props, commands, callbacks, individual avatar imports, and group behavior. The package supports React 19 and includes TypeScript declarations. Historical PNG/WebM media, Studio controls, and Huddle stay outside the library. The Studio source ZIP is a separate artifact and includes workspace sources.

Each instance namespaces every SVG ID/reference using React `useId`, retains stable markup across size/material/theme changes, and owns its controller state. All instances in a document share one RAF and visibility/reduced-motion subscriptions; release them on last unmount. An optional `OmnitarGroup` coordinates initial face bags, synchronized commands, and shuffled Random choices without controlling layout or replacing member nodes. Independent prop requests must not silently become group commands. Public activity setters are idempotent; only Studio buttons implement toggle behavior. Public `planning` maps to internal `building`. Named prop changes are one-shot requests; unchanged props do not renew deadlines, and refs allow repetition. Activities take precedence if both activity and expression props change in the same render. The original standalone adapter is generated from the same package engine; do not introduce a competing animation implementation.

Plain SVG artwork alone does not include these JavaScript-driven morphs or playback state. Embedded SVG scripts do not execute when loaded through an image element. Static SVG export is useful for stills; use the component runtime when a product needs live task changes, random faces, blinking, responsive size/material changes, and continuous handoffs. Export recorded loops separately only when interactivity is unnecessary. Do not replace the current controller with static animation clips as part of an unrelated visual change.

## Procedural materials

Current options: **Flat, Felt, Satin, Ghostly**. Glossy was deleted. The Studio default is Satin.

- **Flat:** original solid colors.
- **Felt:** flat, evenly colored, matte short-pile fleece. The green puppet reference informed the fine nap; the later padded shading and dark bevel-like edges were rejected, as were the earlier long bright fibers and shaggy edge. Use 480 seeded microfibers per 80-unit tile, just 2.5–6.5 SVG units long, with subdued light/dark contrast. Mix the primary color with 14% white (`channel * .86 + .14` in normalized sRGB), making Felt brighter and a little less saturated. Fine grayscale fractal noise adds a small neutral grain (`.10 * noise - .05`) instead of multiplying/darkening the pigment. Mask the result with SourceGraphic alpha before the 0.7-unit body displacement so holes and transparency remain intact. No directional lighting, radial shading, dark contour strokes or embossed depth. Wrap strands across tile boundaries to avoid seams. A dense fine fringe uses the same lightened color and extends at most 4 units outside the live silhouette, over a softly blurred matching undercoat. Its luminance mask subtracts the original body from a stroked expansion, preserving Orbit's hole. Filter only the body and undercoat; keep eyes/mouth/brows crisp. Use stable seeds so fibers do not shimmer. Reduce fiber/fringe opacity below 96px and again below 64px.
- **Satin:** broad soft studio shading and a gently blurred contoured rim. Keep the primary color visible.
- **Ghostly:** a mostly transparent bubble with 5.5% body opacity, primary-colored edges diffused inward using broad, blurred contour strokes and a subtle radial tint. The center reveals the page background. No opaque white backing.

With Dark eyes, Ghostly's eyes, mouth (both fill and stroke), and eyebrows use the avatar's **own primary color in both themes**. The explicit Light eyes selection shows white eyes at 1.3× and hides eyebrows and the mouth. Hard white elliptical reflections and bright white rim lines remain rejected. Only the soft colored fade remains.

Material surfaces clip to the **live body contour**; Felt's outer fringe uses the small expanded contour mask described above. Referenced contour strokes and masks follow morphs automatically. Preserve even-odd holes. Hide inactive layers with `display:none` so unused filters do not render. Switching materials must not restart animations or expression deadlines.

Static image renderers do not support every browser CSS feature. The bundled Sharp/librsvg renderer required explicit grouped selectors instead of `:is(...)`, and resolved per-avatar CSS variables for previews. Diagnose renderer support before changing correct browser geometry. ImageMagick's internal SVG renderer can mishandle inherited group fill and complex filters; prefer Sharp for material checks. Keep helper previews distinct from canonical SVG sources.

## Verification and change workflow

Use local tests and source review. The user stopped browser-based checks; do not use browser automation, screenshots, or browser-based test runners for verification unless explicitly requested again. The checks below describe outcomes to cover with local harnesses and source review, not permission to resume browser checks.

1. Identify whether the request changes geometry, expression sampling, body timing, material, controls, or playback policy. Change the smallest corresponding source.
2. Preserve the approved character while changing one requested variable. A stronger emotion does not require changing the silhouette or eye dimensions.
3. Exercise exact start, anticipation/peak/hold, interruption, completion, and return-to-rest states. For loops, inspect more than one cycle.
4. Check all 25 shapes, especially Ring's hole, Otto's concavities, Stamp's notches, and tall/narrow shapes.
5. Check 40px and 128/160px where detail or clipping changes; check both themes for transparent materials.
6. Verify real outcomes: full-size eyes, unchanged ground, exact final contour, no NaN/Infinity, no stale deadlines, no unwanted autoplay, and correct independent/shared handoffs.
7. A monotonic fake clock is essential. Capture an action's start once; `step(now + 130); step(now + 260)` accidentally advances 390ms when `step` mutates `now`.
8. Run proportional checks. Styling changes need targeted visual/contrast checks; engine changes need motion, interruption, reduced-motion, and lifecycle coverage. Do not weaken assertions merely to pass.
9. Rebuild generated catalog/standalone output when geometry or materials change. Never manually edit the large generated HTML or generated catalog.

The legacy Node harness covers Look, blink, every emotion and deadline, all body gestures, interruption continuity, automatic face cycles, hidden/tab lifecycle, reduced motion, and material control semantics. React tests additionally need UI integration and mount/unmount cleanup. A production build proves packaging, not browser appearance. Use local SVG rasterization when browser/file access is restricted; do not bypass an access block through another hosting/browser route.

## Practical lessons from the iterations

- Simple black capsules and a small smile were more appealing than beady eyes or elaborate facial anatomy.
- Small orbital motion plus thoughtful holds gives more personality than large rotations.
- Pondering, reading, reassurance, and observing need different temporal stories, not just different static mouths.
- Anticipation, grounded squeeze, and eased landing make Jump feel intentional. Bounce works best as its original coherent small-hop sequence.
- Top-down material formation made Enter up feel alive; a prolonged skinny intermediate shape did not.
- Keep eye closure and task state local to the moving avatar so body Random can mix gestures and tasks with independent facial playback.
- Transparent material makes page contrast part of character design. Use the primary color for Ghostly faces, not white.
- Crisp artificial highlight ellipses read as distracting circular lines. Diffused contour color produced the approved bubble appearance.
- Respect explicit cancellations and deleted controls. History explains decisions; it does not authorize restoring abandoned features.

## Scope and collaboration

Handle all project work directly without subagents, including avatar production. This supersedes earlier requests to parallelize or delegate; use subagents only if the user explicitly requests them again. Do not restart Blender/image-generation work or add dependencies on image APIs. No messages, deployment, GitHub publication, or global skill installation is implied by this handoff.

Keep this repository handoff current in `AGENTS.md`, this guide, and `work/character-baseline.json`. These are the active project instructions and specification; no global skill installation is required. A future reusable skill may extract general SVG construction and animation methods, while exact cast geometry, UI defaults, and project-specific preferences stay here.

## Agent Factory concept scenes

Agent Factory's static set contains nine character-free illustrations: retained Idea Factory 07 and Release Crew moved to 08, followed by seven materials-in/results-out factory scenes. Three related forms (Build House, Transformation Works, Assembly Hall) use sideways belts and one physical projection. Buildings and conveyors are ink/surface; incoming materials and finished outputs are accent-filled. Idea Factory retains its concept with a taller flat body and shared side belts. Release Crew has two articulated robot arms, separate assembly parts, a launch-only flame and a low circular pad without table legs. Do not restore Omnitars, starfish, people, Collection Mill or ground marks. See `docs/AGENT_FACTORY_CONCEPTS.md`.

All 41 New Scenes illustrations use distinct stable scene-seeded backdrops at 118.8% scale, with accent radial opacity 1% center, 3% at the 55% stop and 8% edge. Both illustration tabs retain three desktop columns with 224px gaps, two below 960px and one below 640px. Sizes are 160/200/240/320/400/480 (default 240), with 20px between artwork and label.

## Agent Factory animation

New Scenes Animated includes all nine current Factory scenes beside six Automation animations, using the same 41-cell catalog. Eight factory buildings turn input materials into finished results with moving gears, paired alternating piston heads/rods, two disappearing/re-forming chimney puffs and blinking dots aligned with each wall’s bottom edge. Release Crew uses two fixed-length articulated robot arms to assemble body, fins and nose on a low circular pad with no table legs. Flames fire only during takeoff; the complete rocket leaves the canvas before the next parts arrive. The current production binder is `src/new-scenes/animated/production-motion.js`; `factory-motion.js` dispatches it while preserving the older six compatibility studies and rocket. Every source and result uses the canonical artwork, with parallel 2.2-second entrances, continuing action/result cycles, 115% framing, reduced-motion stills and Replay-only controls. The outgoing mask releases foreground objects at the projected exit plane rather than cutting them by the building silhouette. Taller flat-roof factories and 76-unit doors accommodate full-size documents. Paper inputs and all outputs retain canonical size throughout travel; the idea bulb also travels at full size along its actual side belt. Both roof pistons mount directly with no raised Works block, and both puffs fade completely before re-forming. See `docs/illustration-reviews/factory-production-motion-v8.md` and `scripts/check-production-exits.mjs`. The previous six Factory drawings remain compatible package exports and are absent from the current animated section.
