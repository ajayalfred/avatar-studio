---
name: themed-ink-scenes
description: "Create original, editable ink-and-accent SVG/React scene illustrations from a scene description or supplied visual references, with theme-controlled colors and PNG previews. Use for expressive line illustrations, onboarding scenes, and illustrated empty states."
---

# Themed Ink Scenes

Create original scene drawings with a light, human line, selective solid shapes, and exactly two drawing pigments: **ink and accent**. The environment's surface is a separate background/occlusion role. Deliver editable SVG, React, and PNG previews unless the user narrows the output.

**Accent is fill-only. Never use it for outlines, strokes, arrows, checks, trails, or conveyor edges.** Use ink for contours and line details, with surface-colored negative cuts only where needed. An accent selection changes filled areas across the illustration while its contours retain the theme's ink.

## Learn the visual language first

Read [visual-grammar.md](references/visual-grammar.md) before composing. It distinguishes the recognizable drawing decisions from merely making a sparse icon. The guide comes from all 88 user-supplied local references, plus the user's architecture example; see [study.md](references/study.md) for evidence and limits. No model was trained and no complete commercial library was reviewed.

For people or containers, also read [construction.md](references/construction.md). Human joints and proportions must be anatomically coherent; container openings, rims, walls, floors, and contents must describe a believable volume. Artistic freedom applies to viewpoint, composition, line, gesture, and narrative scale within those constraints.

Use the supplied files when present. The user stopped external downloads: do not fetch more references without a new request. Reference files belong in the private study folder, not in the shipped illustration or copied into the skill package.

## Keep the message simple

Use the least complicated composition that clearly communicates the scene. Establish one dominant subject and one shared action; add supporting objects only when they explain that action or its result. Every detail should help the viewer understand the idea at the smallest display size. Remove redundant panels, repeated rows, decorative marks, extra sheets, and unnecessary mechanisms when they compete with the message. Prefer a few clear silhouettes and readable relationships over a busy collection of symbols. Simplify while preserving the details that identify the feature and make the action believable.

Keep the result an illustration of a scene, rather than an enlarged interface icon. Use recognizable objects with a little physical construction: a coherent page fold, recessed case opening, shallow side face, or purposeful workspace detail. Balance conceptual clarity with enough context to identify the work being done. If a composition reads only as generic pills, cards, arrows or a play symbol, rethink the object or its action before adding decorative marks. The retained factory and rocket provide the upper detail reference; the middle concepts should be lighter than those anchors while still belonging to the same illustrated world.

Accent may form a meaningful larger mass when it strengthens the composition. Choose its size and placement by visual hierarchy and the story, without a strict small-highlight rule. Accent remains fill-only; outlines, checks, arrows, and connectors remain ink.

## Shared scene backdrop

Every newly created scene includes one distinct, scene-seeded soft blob-shaped backdrop behind all scene objects, unless the user explicitly requests otherwise. All current gallery illustrations, including retained scenes in every section, use this same backdrop treatment. Its fill is a radial gradient of the selected accent: 1% opacity at the center, 3% at the 55% stop, and 8% at the edge. This is an explicit gradient/transparency exception for the backdrop only; foreground artwork stays fully opaque. Keep it fill-only and behind every foreground object. Match theme/accent changes and PNG exports. Keep every backdrop silhouette deterministic per scene and scale it to 118.8% about its center. Foreground scene scale stays independent. Provide the app’s global backdrop switch, default on, without changing the scene geometry or other controls.

Do not add freestanding ground lines, baselines, floor dashes, or perspective strokes beneath scene objects or figures. The blob supplies the shared scene context. Keep genuine object contours, table edges, legs, shelf supports, and meaningful workflow connections; those describe the subject itself rather than a decorative floor.

## Workflow illustration language

The current Workflows section contains only retained Paused Workflow and Workflow Decision (15/16); do not restore deleted replacements without a new request. For future requested drawings, use those two as inspiration for clear flow, generous shapes, directional ink connections, and a meaningful accent stage. Vary the visual idea and composition substantially across a batch. A handoff, a gate, a dependency lock, a feedback circle, joined contributions, or a route selector can explain workflow execution without repeating the same diamond tree. Show an agent making a choice or executing work when it clarifies the action; give its existing arm a believable contact with the relevant object. Keep one dominant relationship and only the necessary supporting steps. Do not make every variation a miniature agent inside a window, a repeated branching chart, or a detailed product-session scene. Routes belong behind opaque nodes and props; arrowheads must meet the actual route endpoints. These are editorial workflow concepts chosen by the user, not claims about an unverified visual programming feature.

## Agent Factory scene clarity

Agent Factory uses character-free production scenes: recognizable materials enter on sideways input belts, a related factory building processes them, and a finished result exits on an output belt. The static set has nine scenes: taller Idea Factory 07, robotic Release Crew second at 08, then seven material-in/product-out scenes. See `docs/AGENT_FACTORY_CONCEPTS.md` for the current approved creative brief. Do not use Omnitars, starfish or people.

Use three related flat-roof buildings with taller walls and doorways: Build House for brief→feature, data→report and documents→answer; Transformation Works for bugs→fixed code and wireframe→interface; Assembly Hall for code→tested build and contributions→integrated release. Collection Mill was rejected. Buildings and belts use ink and surface ONLY; accent fills belong to input and output objects. This is the user's scoped exception to the generic one-accent-carrier recommendation. Idea Factory keeps its idea-in/parcel-out concept; Release Crew retains the accent nose and adds a takeoff-only accent flame. Add restrained ink/surface gears and three status dots in place of factory windows, two neighboring fitted roof pistons and two chimney puffs. Give these parts separate semantic owners so future motion can rotate gears, blink dots and move piston rods without new artwork. Status-dot centers follow the projected bottom edge of their wall. Both pistons mount directly to the roof with no raised block; canonical rods are 10 and 22 units to support opposed travel. Animation is authorized for all nine current Factory scenes. Idea Factory keeps its concept and footprint with taller walls and the same belt design as the production scenes. Release Crew has two robotic arms and a low circular launch pad, without table legs, and four semantic rocket parts plus a takeoff-only flame.

Use the existing Idea Factory's side belts, shallow physical depth and readable openings as the family reference. Derive belt tops, supported loads, wall planes, roof ridges and doorway contacts from one projection. Separate the two contribution lanes visibly. Opaque walls hide incoming rear geometry; an outgoing object is painted after the building so its faces are never crossed by the factory outline. Keep genuine supporting legs and object edges, with no decorative ground strokes. Each scene retains its distinct soft blob. Do not start or modify animations when only static artwork is requested. Existing legacy Factory drawings remain the canonical sources of their approved animation studies and compatibility imports until separately replaced.

## Turn a description into a drawing

1. Identify the subject, action, and visual metaphor. Decide what must be understood at the smallest intended size. Infer routine details; ask only when ambiguity would change the scene's meaning.
2. Choose a composition: object close-up, person doing something, a small group, diagram, or environment. State the dominant subject, supporting props, accent carrier, viewpoint, and intended size in a short brief.
3. Block silhouettes and overlaps before interior details. Choose an expressive angle for each scene; vary tilt and viewpoint across a batch rather than imposing one camera. Keep that chosen geometry stable across renders, size changes, and themes. For architecture matching the user's example, a shallow front edge around 12° and a steeper return around 26° is one useful preset.
4. Draw deliberate curves, soft corners, and slight asymmetry. Choose a few solid ink anchors and a meaningful accent mass. Many accent shapes have no ink outline. Remove hidden edges and unnecessary seams. Avoid reducing every subject to perfect rectangular boxes.
5. Add only details that identify the subject or explain the action. Express a person's intent through posture and hands before adding facial detail. Add context, plants, symbols, or action marks only when they contribute to the scene.
6. Assign paint roles while drawing. Do not paint everything blue and recolor it later, or bake a white page into faces and clothing. Follow [palette-contract.md](references/palette-contract.md).
7. Resolve every overlap using [occlusion.md](references/occlusion.md). Paint complete rear objects, including their details, before the next foreground object's opaque silhouette. A visually unpainted face still needs a surface fill when it hides something. Clip interior details to their owning surface. Never let conveyors, shelf edges, connectors, or background marks show through foreground objects.
8. Audit construction before export. Inspect each person's neck/shoulders and limb connections, and each container's rim, inner walls, floor, and occupied space. An empty container must read as empty. Fix anatomy or the underlying volume rather than adding details to disguise an inconsistency.

Preserve the user's brief. Use the references to learn general construction and color handling; invent the composition and contours rather than tracing or reassembling source assets. A style study is not a license to ship the reference files.

## Output contract

- Use `--illustration-ink`, `--illustration-accent`, and `--illustration-surface`. Defaults: `#191919`, `#38a1ff`, and the host surface. Accent is an app input and can differ between themes.
- Expose `--illustration-stroke-width` and an optional `strokeWidth` prop. Start at 1.8 in light mode and 1.0 in dark mode; allow independent theme adjustments. Scale heavier detail strokes proportionally instead of leaving hardcoded exceptions. Changing width must preserve geometry, opaque fills, and clipping.
- Prefer a `400 400` viewBox for square scenes. Keep useful breathing room; don't force an elongated scene to fill the square vertically.
- Keep paths and semantic groups editable. Inline SVG/React supports app CSS variables; an SVG loaded through `<img>` does not inherit the surrounding page's tokens. Explain that integration difference when relevant.
- Use an accessible title/description with per-instance IDs in React. Expose `size`, `ink`, `accent`, `surface`, `strokeWidth`, and `decorative` when integrating. Use [InkIllustration.jsx](assets/InkIllustration.jsx) as the frame; its `InkObject` helper paints a complete opaque silhouette and clips its details.
- Generate the standalone SVG and React from the same geometry. PNG is an export, never a raster image embedded in an otherwise empty SVG.
- Use [original-inbox.svg](assets/original-inbox.svg) only as a small original example of the paint contract. Do not reuse its composition for unrelated briefs.

[OriginalInbox.jsx](assets/OriginalInbox.jsx) contains the same example geometry in the React frame. Set palette props directly, or omit them to inherit the host's CSS tokens:

```jsx
<OriginalInbox size={160} accent="var(--app-accent)" surface="var(--page-bg)" />
```

## Inspect, then finish

Validate the SVG's palette and references:

```sh
python3 scripts/validate-svg.py path/to/scene.svg
```

Render in both themes at the smallest requested size and a normal display size:

```sh
node scripts/render-previews.mjs --input path/to/scene.svg --output path/to/previews --sizes 160,480,720
```

Run these commands from the skill directory, or prefix the script paths with its location. The Node scripts need an existing Sharp installation. If it is outside Node's normal resolution, pass `--sharp-module /path/to/installed/sharp`. They do not install packages or download images.

Inspect the actual PNGs. Check silhouette readability, clear gestures, contrast, and color hierarchy. Audit every foreground overlap at the smallest size and at an enlarged size in both themes: rear contours stop at the occluder, interior marks stay on their own face, and intended openings remain open. Include a pixel check at an actual overlap for each scene; a source-level palette pass cannot prove occlusion. Change the accent to a second hue to expose hardcoded paint. Preserve repository browser restrictions; local SVG rasterization is sufficient here.

The user requires feedback from the designated **Illustration Review Agent** before a generated illustration is complete. For this project, its independent session is `77290926293501`. Read its history with `sys_session_get_history`, then request a read-only review with `sys_session_message` (not subagent-send). Supply versioned, labeled light/dark PNGs at the minimum and normal sizes, source SVG paths, scene IDs, and source hashes. Announce each review request and the received verdict in the main chat. Get an actual per-cell verdict; queued delivery is not feedback. Apply concrete redraw instructions, regenerate the SVG/React and PNG outputs from the corrected source, and send revisions back for review. Record feedback and the reviewed source version. If that session or tool is unavailable, report the missing review route rather than claiming review passed. The user's authorization covers messaging this designated reviewer, not unrelated sessions.

Do not use a fixed path count as a quality score. Simplify repeated texture, unreadable marks, and unneeded seams while retaining the details that carry the story. Report what was generated and checked, and any unresolved visual limitation.

## Organize scenes by product meaning

Give catalog entries stable semantic IDs, the original scene prompt, a thematic group, and feature keywords. Use those meanings when extending a product's feature set; never infer a scene's purpose from its display number. Each group must represent one theme; split combined categories instead of joining them with an ampersand. This project's groups are Automation, Agent Factory, Workflows, Planning, Delivery, Content, and Communication. Add a new group when a future feature does not fit. Keep display numbers sequential in group order and preserve the scene IDs when regrouping.

The user's definition of **Agent Factory** is spinning up teams of agents to resolve a particular software engineering task. New concepts should show purposeful teamwork such as dividing a brief, parallel implementation, testing, review, and integrating a solution. Generic carton production or an unrelated group of robot icons does not establish that meaning. Preserve the original retained Idea Factory drawing when requested.

## Reviewing another supplied batch

Use `scripts/analyze-references.mjs --input FOLDER --output FOLDER` to inventory local references and create indexed contact sheets. It records dimensions, hashes, approximate pigment statistics, and explicit visual-review fields. Inspect every sheet before marking files reviewed. Distinguish reference PNG observations from unknown source-vector construction. Do not claim coverage beyond the supplied batch.

Current Factory backdrop exception: use a .8 frame multiplier before the shared 118.8% shape treatment so the 115% foreground zoom yields 92% of Automation backdrop size. Preserve centered animated wrappers. Draw two simple round smoke bubbles with a clear gap; reserve upper room for their visible expansion and disappearance.
