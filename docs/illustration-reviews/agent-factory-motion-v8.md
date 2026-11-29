# Agent Factory motion v8 — owner verification

All eight Agent Factory cells07–14 now animate on New Scenes Animated, alongside the six existing Automation studies. This is implementation-owner motion verification under the user's request and the local animation skill. The forty independently approved static drawings and historical independent motion reviews remain unchanged.

## Scene actions

| Cell | Scene | Continuing action and result |
| --- | --- | --- |
|07|Idea Factory|The existing bulb approaches and drops into the intake; steam reacts; a checked parcel emerges through the real doorway and travels onto the output belt. The wall silhouette masks the moving parcel outside the doorway.|
|08|Divide the Task|The brief's requirements write, existing branches reveal together, then both contribution sheets receive code. Routes remain attached to their sheets.|
|09|One Shared Codebase|Two contributions prepare in offset phases, lift and settle behind the filecase's opaque front lip. The whole case assembly shares its small accent motion.|
|10|Separate Workspaces|The two existing code blocks write independently in separate laptop screens. Each screen, shell and keyboard base stays together.|
|11|Resume Here|Completed code and its check remain visible on the left; the fitted bookmark moves slightly while work continues in the right-page code block.|
|12|Choose One Approach|The two alternatives lift slightly in turn, then the complete selected proposal comes forward and its content fills in. Paper edges move with their sheets.|
|13|Show the Working Result|The existing preview responds, result content writes, and the attached source-change tag updates. Frame, tag and attachment loop move as one assembly.|
|14|Release Crew|The existing payload code prepares, then the rocket and both fins lift together, hold above the fixed platform and return ready for the next launch. No exhaust marks are added.|

Each scene builds on parallel tracks within 2.2 seconds and continues its own 5.2–6.6 second cycle. Replay restarts only its own scene. Reduced motion shows the complete approved still; hidden/offscreen/collapsed scenes suspend their clocks. Theme, size, accent, stroke and backdrop settings retain the SVGs and controllers. Factory retains 115% framing.

## Artwork and implementation

`FactoryArtwork` renders the canonical React illustration directly. `bindFactoryArtwork` groups existing nodes into semantic motion owners in place; it never copies a drawing, adds visible routes/glyphs/particles or changes source contours. Opaque surfaces and owner clips move together. The added SVG geometry consists of invisible owner-local entrance clips and a delivery mask derived from07's existing wall, doorway and belt boundary. Compound code paths are split into equivalent editable subpaths for staggered writing; their original compound stroke is restored under reduced motion for exact raster parity. Reduced motion bypasses that moving mask to retain exact static pixels.

Bindings reuse their semantic wrappers during StrictMode reinitialization. Path measurements and selectors are cached at binding time; controllers own live attributes and release RAFs, visibility/media listeners and observers on unmount. The reusable illustration package uses the same binder and canonical components, with optional lazy-loaded motion through `animated`.

## Expert-directed refinement

The user requested feedback from Motion Design Expert session `77290926433977` because the first draft did not feel as smooth as Automation. Its actual v4 review identified the double-eased whole-canvas reveal, orphan branch routes, structural folds resetting with code, an incorrectly targeted preview icon, and abrupt entrance/cycle resets. It supplied per-cell semantic timing. Main implemented the revisions directly.

V8 builds owner silhouettes on local bounds and absolute timing, easing once. Main subjects become recognizable by700ms; seams, headers, code, results and checks continue on overlapping tracks through1750ms, followed by a short hold before the2200ms loop handoff. Equivalent code subpaths use local stagger; folds, headers, panels and saved left-page work remain structural. Work refreshes through an explicit short reverse-draw window before its next write, preserving the completed pose at both loop boundaries. All connected brief/route/card parts share their small motion; the notebook/bookmark, rocket/fins and result/tag/attachment stay assembled. The corrected result preview targets `M23 46h45v45H23Z`, independently of its play glyph.

Motion Design Expert's actual v8 recheck passes all eight scenes at binder SHA256 `e98ff015d8d3702151dc234872688b466da8bcd472280748705829f0e7dd47b4`. It independently rendered early frames in both themes at320px/115% and checked16 entrance/cycle seams (zero high-contrast changed pixels),16 byte-identical reduced-motion stills, two-cycle structural preservation, saved left-page/check continuity, correct preview targeting and idempotent binding. No choreography redraw remains. The expert did not rerun the owner's overlap/lifecycle/package checks below. Its read-only report is retained separately as `agent-factory-motion-v8-expert.md`.

## Concrete verification

- 28 focused Factory/gallery/backdrop/existing-animation tests pass, including independent Replay for all 14 live scenes, stable SVGs across global controls, strict cleanup, no added drawing geometry, idempotent binding, exact reduced-state restoration, and source/destination activity over two cycles.
- 32 additional pixel continuity probes cover entrance-to-loop and cycle boundaries across both themes: zero high-contrast changed pixels in every comparison. All eight have a recognizable owner by700ms; routes/arrowheads stay hidden before pages.
- 16 canonical raster comparisons (eight scenes in both themes) are pixel-identical to the approved static drawings at 720px.
- 80 moving/rest opacity probes pass with injected rear marks, deliberately removed silhouettes and a second dark-theme accent.
- 136 frozen absolute-time SVGs cover entrances, settled poses, two cycles and reduced motion. Actual light/dark 160px and 320px PNG sheets were inspected at Factory's 115% framing. All image rendering uses local Sharp; no browsers are used.
- The app production build passes. The installed `@omnitar/illustrations` 0.3.0 archive passes offline installation, 80 canonical static SVG comparisons, SSR/TypeScript, lazy per-scene bundles, and lifecycle/reduced-motion checks for all 14 supported animations.
- All 40 current static SVG hashes still match independent approval. All 132 existing Automation frames retain their exact previously verified hashes; only their source-record dependency on the changed gallery integration is refreshed. No Automation action or timing is changed.

Frozen evidence: `outputs/new-scenes/factory-motion-v8/`, including `source/motion-sources.json`, `manifest.json`, `canonical-geometry.json` and `occlusion-checks.json`. Current source/frame bindings are recorded under `approved.json.motion_verifications`; historical `motion_studies` are preserved.

```sh
node scripts/export-factory-motion.mjs --output outputs/new-scenes/factory-motion-v8/source
node scripts/render-ink-review.mjs --input outputs/new-scenes/factory-motion-v8/source --output outputs/new-scenes/factory-motion-v8 --sizes 160,320 --sharp-module /path/to/sharp
node scripts/check-factory-motion.mjs --input outputs/new-scenes/factory-motion-v8 --sharp-module /path/to/sharp
node scripts/check-factory-continuity.mjs --output outputs/new-scenes/factory-motion-v8 --sharp-module /path/to/sharp
node scripts/check-ink-review.mjs --motion --input outputs/new-scenes/factory-motion-v8/source
```

Commit/push requests go only to Repo Pusher session `77290926295025` through normal hooks. This is motion verification, not a new independent static-art approval or a production deployment claim.
