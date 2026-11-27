# Reference study: user-supplied Brooklyn selections

## Scope and evidence

Reviewed **all 88 user-supplied PNG files**, R001–R088, not the complete 1,779-item commercial collection. All 88 are `400 × 400` pixels and have distinct file hashes. The original architecture reference supplied in chat was also inspected for its camera and scene construction.

Sources for this study are the local user files under `work/brooklyn-study/user-references/`. The user stopped external downloads; this skill does not depend on downloaded gallery boards or customer screenshots. The earlier web cache is separate from this study and is not evidence of full-library coverage.

Local audit artifacts:

- `work/brooklyn-study/user-analysis/manifest.json`: file names, IDs, SHA-256, dimensions, rough pigment statistics, and explicit visual-review status.
- `work/brooklyn-study/user-analysis/contact-01.png` through `contact-06.png`: all references, labeled with their IDs.
- Original references remain local study material. The skill carries written observations and an original demonstration, not copies of the reference artwork.

The collection page at <https://www.streamlinehq.com/illustrations/illustrations-brooklyn> establishes the collection identity; the actual drawing observations below come from the supplied files, not its marketing descriptions.

## Measured observations

| Observation | Result | Interpretation |
| --- | --- | --- |
| Local reference count | 88 files, 88 distinct file hashes | Exact byte identity was checked; near-duplicate compositions were not algorithmically deduplicated. |
| Canvas dimensions | All 400 × 400 | A consistent presentation frame can contain very different subject proportions. |
| Dominant opaque ink | `#191919` | Main lines and dark anchors share one pigment role. |
| Dominant opaque accent | `#38a1ff` | A single configurable hue carries both contours and large fills. |
| Approximate accent share of foreground | 12.6% minimum, 48.2% median, 87.6% maximum | A fixed small accent quota would contradict this batch. These are raster estimates, not source-vector fill areas. |
| Approximate painted canvas share | 6.1% minimum, 14.8% median, 34.8% maximum | Large open areas are central. This is painted pixel area, not the subject's bounding-box size. |

The other high-frequency RGB values are mostly antialiasing/intersections of the main pigments. Do not mistake them for intentionally authored third colors. Raster files do not reveal the original path count, stroke settings, curve handles, layer naming, or whether lines were expanded.

These measurements describe the reference batch. The user's current output contract uses accent for fills only, ink for contours, anatomically coherent people, physically consistent containers, and independent light/dark stroke weights. Follow that contract even when a reference uses an accent-colored line or a more exaggerated construction.

## Complete review index

IDs are alphabetical by supplied file path and match the manifest. Every contact-sheet cell was inspected.

| IDs | Subjects | Reusable observation |
| --- | --- | --- |
| R001–R003 | About our team | Overlapping shoulders and varied poses connect a group; selectively colored clothing carries the accent. |
| R004–R005 | Agency; alignment | Furniture can frame an empty workplace; a conceptual diagram can carry a scene without people. |
| R006–R011 | Analyze data | Charts, lenses, paper and hands can change scale to emphasize the analytic action. |
| R012–R018 | Approval variants | The same idea supports several compositions: close-up stamp, enlarged document, portrait, full-body figure, or desk interaction. |
| R019–R020 | Assistant | A phone, hand, and speech form a compact hierarchy; accent can define the device or support graphic. |
| R021–R023 | Asynchronous work | Day/night blocks and a globe communicate the setting without detailed architecture. |
| R024, R026–R028 | Creativity | Symbols form a story around an action; they are not arbitrary background decoration. |
| R025, R029–R033 | Productivity | Dynamic posture and a few high-value props can carry energy; black and accent fills balance one another. |
| R034–R038 | Bike to work | Wheels and limbs need clean overlap; backgrounds range from absent to a few city lines. Not every scene uses the same camera. |
| R039–R040 | Brainstorm; bug found | A large metaphor and an accent reveal can replace explanatory copy. |
| R041–R043 | Clean up | Hand/tool contact, body direction, and a few environmental cues make the action legible. |
| R044; R053–R056 | Coworking spaces | A scene can be a quiet furniture composition or a relaxed human interaction; accent may be a seating mass. |
| R045–R048 | Collaboration | Shared surfaces, hands, building blocks, or facing devices establish a relationship. |
| R049–R052 | Conference; experts; writing; coworkers | Scale and framing select what matters: screen, speaker, large paper, or pair of people. |
| R057–R060 | Organization; day shift; deadlines | One dominant prop plus a few meaningful marks identifies an abstract product state. |
| R061–R064 | Designer; desk bikes | Small UI marks are subordinate to the workstation/character silhouette and should be simplified at small sizes. |
| R065–R073 | Nomads in airports, cafés, and near beaches | A small number of setting cues—window, luggage, menu, palm, waterline—can locate a scene. |
| R074–R076 | Directors; diverse team | Contextual symbols, a long meeting table, or a puzzle change the layout to suit the idea. |
| R077–R079 | Documents | Paper curls and staggered sheets add character without realistic shading. |
| R080–R085 | Evaluation | Check marks, stars, charts, and people support several scales and focal choices. |
| R086–R088 | Meeting; freelancer; promotion | Shared objects, relaxed posture, and directional motion distinguish scenes with the same palette. |

## Drawing conclusions

1. **Two colors are structural.** Assign ink and accent as roles at authoring time. Accent is not an afterthought or a globally replaced blue hex.
2. **Minimal does not mean geometrically empty.** Selective detail, curved silhouettes, open contours, and intentional solid masses produce the character. A featureless CAD box with a blue edge does not.
3. **Composition varies with the message.** A person, oversized document, hand, workstation, or diagram can dominate. Don't force every input description through one scene template.
4. **People read through posture and contact.** The gesture is often more informative than the face. Hair, trousers, shoes, and clothing provide deliberate visual weight.
5. **Depth is economical.** A few correctly placed edges and overlaps are enough. The architecture example supplies a useful camera preset, but the broader batch is not uniformly isometric.
6. **Accent can be large.** Its semantic role and balance matter more than a percentage ceiling.
7. **Whitespace includes unpainted objects.** Clothing, faces, papers, and building surfaces usually remain substrate-colored. An opaque mask and true transparency must be distinguished for dark mode.
8. **Final size controls detail.** Preserve the action and identifying feature before patterns, text-like lines, spokes, and background marks. A path-count target cannot replace this judgment.

## Limits and next validation

This is a written drawing skill, not a trained image-generation model. A useful skill can preserve these decisions, output contracts, and evaluation criteria, but drawing quality still depends on composition and visual iteration. The supplied sample is especially strong in work/productivity scenes and weaker in architecture, animals, and other categories. Use new user-supplied references when a future brief exposes a gap.

Validation should include both technical palette checks and at least one original, unrelated scene description. A passing SVG validator proves neither visual similarity nor good illustration. Report the actual rendered result instead of promising indistinguishable output.
