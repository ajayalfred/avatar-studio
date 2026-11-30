# Drawing grammar

Evidence: 88 user-selected Brooklyn PNGs, IDs R001–R088 in the local study manifest. These are observed patterns, not a claim about all 1,779 library entries. Numerical geometry/stroke suggestions below are working defaults for new drawings, not measurements of unavailable source SVGs.

## Composition carries the idea

Choose a dominant relationship: a hand approves a page, people arrange blocks, a traveler uses a laptop, a lens reveals a chart. The main subject and action read before small marks do. A sheet of paper may be larger than a person when that clarifies the concept (R012, R016, R051). Illustration scale is narrative, not engineering scale.

Useful composition families:

| Family | Reference evidence | Drawing decision |
| --- | --- | --- |
| Close-up object and action | R010–R011, R015, R017–R018, R040, R051, R077, R079, R084 | One large object/gesture; a few supporting marks, with clear foreground overlap. |
| Person and workstation | R007, R014, R029–R033, R055, R061–R064, R078, R087 | Character silhouette and hand action are the focus; desk, chair, and screen establish the setting. |
| Group and shared task | R001–R003, R026, R044–R048, R054, R056, R080–R083, R086 | Use body orientation, gaze, and a shared object to connect people. Avoid a row of unrelated cut-outs. |
| Framed environment | R021–R023, R037–R038, R053, R065–R073 | A few window, wall, furniture, or landscape lines suggest the environment; avoid a fully rendered background. |
| Concept diagram | R005, R009, R024, R039, R059–R060, R076, R085 | Make the metaphor legible through layout and color, rather than adding explanatory text. |

These are alternatives, not ingredients to cram into every scene. Symmetry works for a meeting table; an off-center figure and oversized document work for approval. Some references use a partial baseline. This project now omits decorative ground lines, baselines and floor dashes beneath every scene; genuine object contours and structural supports remain.

## Line, mass, and intentional gaps

- Black line is confident, gently irregular, and generally rounded at ends and joins. Long edges can bow subtly. Avoid repeated jitter, doubled sketch lines, noise filters, or an algorithmic wobble on every edge.
- Soft silhouettes matter more than rounding every rectangle equally. Papers bend, clothing flows, hands gesture, chairs have character. Diagram frames and charts may remain simple geometric shapes.
- Interior marks are subordinate to the silhouette. A short crease can describe a sleeve; a few lines can describe a page. Leave a gap rather than creating a knot where several contours meet.
- Solid ink anchors are deliberate: hair, trousers, shoes, monitor frames, or a keyboard can balance a light scene. Don't use gray shading to add weight. R022, R028, R033, R040, R055, and R063 show different ink anchors.
- Use flat substrate fills to hide covered geometry. An outline-only rear object must not show through a face, page, hand, or foreground prop. Transparent holes and opaque occlusion are different operations.
- Finish each rear object's details before painting the next foreground silhouette. Close the full occluding shape, then clip its details to the appropriate face; see [occlusion.md](occlusion.md). Never put a final pass of all rear contours on top of the foreground.

For a new `400 × 400` scene, a stroke around 2–2.5 user units is a useful starting point, with restrained thinner detail when needed. Inspect the rendered result before fixing a number. Raster references do not establish exact original vector stroke widths or whether strokes were expanded into outlines.

## Accent is a compositional role

The accent may be a filled shirt, laptop, chair, chart, or broad environmental shape. It is not limited to tiny highlights. R021 and R023 use large accent fields; R053 is mostly fine structural line; R077 uses accent for documents; R084 gives a clipboard a strong colored gesture. The user's current output rule is stricter than the reference batch: accent is for fills only, even where a reference uses accent contours.

- Pick an accent carrier tied to the action, then echo it sparingly elsewhere when needed.
- Accent fills often have no ink outline. An accent-colored laptop or shirt can define its own silhouette. Where a contour is needed, draw it in ink; never use accent strokes.
- Use substrate-colored negative marks inside a colored mass when they clarify form. Those holes follow the host surface, not hardcoded white.
- Black fills and accent fills can both be large, but must not compete across unrelated objects. Don't recolor every second object by a mechanical rule.
- Avoid a predetermined "accent must be 10%" rule. The supplied batch's approximate accent share varies widely; the useful invariant is hierarchy and two pigment roles.

## People and gestures

Use relaxed, varied silhouettes and recognizable posture. Heads and hands may be enlarged for expression. Faces use very few marks; a dot or short curve often carries more than detailed anatomy. Hair is a useful solid anchor. Clothing folds are selective; patterned clothing appears in the references but is often expendable in a small UI scene.

Construct hands from the action: holding, pointing, stamping, typing, or greeting. A hand should contact the object it acts on. Fingers should not collapse into a tangle at the final size. Avoid turning every character into the same round head, capsule torso, and stick limbs.

Use [construction.md](construction.md) for anatomical checks: coherent neck/shoulder attachments, plausible limb proportions, and correctly connected elbows, wrists, hips and feet. The same guide checks containers for consistent openings, wall thickness, recessed floors, and clearly empty or occupied interiors. Preserve expressive artistic choices around that physical foundation.

## Perspective is chosen, not imposed

The set is not uniformly isometric. R001–R003 are near-frontal portraits; R010–R011 use tilted diagrams; R053 and R075 use depth in furniture; R077 is a three-quarter box with loosely drawn papers. Preserve perspective within each object while allowing conceptually enlarged or floating props.

The user's separate sustainable-building reference provides an architecture preset: shallow front roof edges around 12°, receding edges around 26°, upright verticals, balanced visible faces. Use it when matching that view. Don't treat it as the collection's single camera or copy the reference's exact coordinates.

Use perspective for roofs, tablets, shelves, and benches. Faces, organic forms, papers, and expressive contours often need hand-directed curves rather than a projection applied to every point.

Across a batch, preserve distinct artistic angles and tilts suited to each subject. Keep each chosen angle stable in the SVG; do not randomize geometry during React renders or theme changes.

## Simplicity protects the message

Prefer the simplest scene that makes the action clear. Start with a dominant object and a shared action, then keep only supporting shapes that explain what is happening or what changed. At small sizes, extra panels, repeated code rows, overlapping sheets, decorative marks, and mechanical seams can obscure the meaning. Remove those first. A few purposeful details are more useful than a dense illustration, and color can carry a larger meaningful shape when that makes the composition easier to understand.

## Small-size decisions

The smallest requested size determines what can survive. Preserve the dominant silhouette, action, and distinctive prop. Remove tiny text, repetitive keys, repeated page lines, cloth pattern, excessive spokes, and background clutter first. Do not delete the contextual object that explains the scene.

Working starting points: keep important gaps a few final-display pixels wide; give a hand, check, or arrow enough area to remain distinguishable; avoid low-contrast hairlines. These are readability judgments, not a universal detail budget. A rich 720px editorial scene and a 160px empty state may require different geometry, not just a CSS resize.

## Failure modes to reject

- Sterile CAD boxes with a blue stripe: palette alone does not create the visual language.
- A stock symbol collage: props do not share a composition or action.
- Every surface outlined twice: edges become heavy and crowded.
- Gray wash or transparent accent overlays: creates a third pigment or muddy overlap.
- Pure-white face/page fills in dark mode: background and occlusion roles were confused.
- Blue-only implementation followed by global color replacement: loses semantic roles.
- A universal isometric camera, plant, cloud, or action-ray halo applied to every scene.
- A hard path-count ceiling used as a substitute for inspecting the drawing.

## Agent Factory concept scenes

Use character-free production scenes with a clear input→factory→finished-output relationship. The nine-scene static set retains Idea Factory 07 and Release Crew 08 and adds seven production stories using three related building silhouettes: Build House, Transformation Works and Assembly Hall. Keep their shallow depth and sideways input/output belts consistent. Buildings and conveyors use only ink/surface; accent belongs to incoming materials and outgoing results. Retained anchors keep their approved paint. No Omnitars, starfish, people, Collection Mill or decorative ground strokes. Distinguish inputs and outputs through recognizable working content, rather than adding unrelated machinery. Use one projection for supports, roof planes, actual doorways and load contact. Paint output objects after the building; all foreground silhouettes remain opaque. Existing animations are separate approved studies until new motion is requested.
