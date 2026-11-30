# Factory production v9 — independent static illustration review

**PASS: all 9 Factory cells and the supplied flame construction study. No required localized redraw remains.**

This is the final source-bound static approval for the frozen v9 artwork. The complete current catalog has nine Factory drawings reviewed here plus32 exact prior approved carries outside Factory, totaling41 unique sources. V7 and v8 remained held; their targeted observations were carried only after explicit geometry comparison, and all nine v9 cells received actual raster inspection. This report satisfies the static illustration review gate for the existing delivery flow.

Reviewer: Illustration Review Agent, session `77290926293501`. Completed: `2026-11-30T05:58:28Z`. Frozen manifest: `2026-11-30T05:50:28.890Z`.

## Evidence binding

- Transport:24,361 gzip JSON bytes, SHA256 `e1334810d129c3d1b7b6c71815aea0fed5e4a3cdb41f2b200212498e7743ff5a`. All six numbered parts reconstruct32,484 base64 characters; their arrival order was normalized by part number before decoding.
- Frozen nine-source manifest SHA256: `24fde3e8a41da8f1889067912e2d91495734211a65abd7f1a1e50146f79f6ba8`. Every actual canonical SVG hash matches the manifest and full catalog.
- Full41-source catalog SHA256: `6de14e30baa7764ac4826bad7c8171852fa700505070a66650685de1e49b8d00`. There are41 unique IDs, nine current Factory hashes and32 exact approved non-Factory carries.
- Native expected54-image RGBA hash-list SHA256: `a253826a8606c82515a82a5496fc4cc12193663be4b71a0cd493bcd04a6c08f9`.
- Render recipe SHA256: `b60603b768617ff7fb087ae37e48f5a526b4d70132d031cf51d9fbace3675d06`. Recipe and token resolver are byte-identical to the inspected prior version.
- Supplemental supplied takeoff SVG SHA256: `92df7b01619d09b909f0f125679eed0ac385ee9e37cc6cf5e6f84862849c24a3`. This is an element-study pose of Release Crew and is not a42nd catalog scene.
- Imported at `.isaac/import/factory-production-v9/`. Reconstructed54 canonical PNGs with `node render.mjs --sharp-module /Users/ajay.alfred/.npm/_npx/8b377f6eec906bc4/node_modules/sharp`. Reconstructed six supplemental PNGs with the same command plus `--input supplemental --output supplemental-renders --sizes 160,240,720`. No browser, download or installation was used.

## Actual review and final geometry findings

Inspected all nine canonical cells on labeled160px and default240px sheets in both themes, then all nine individual720px images in both themes. Also inspected the supplied flame pose at160/240/720px in both themes. Canonical framing is115%, with light stroke1.8 and dark stroke1.0. The54 canonical RGBA hashes exactly match native expected pixels; the six supplemental PNGs were locally rendered and inspected, with local hashes recorded separately.

All nine backdrops now use the0.8 counter-frame scale around(200,200) before the unchanged118.8% seeded backdrop transform. Combined with the gallery foreground enlargement,1.15×0.8=0.92, giving92% of the ordinary Automation backdrop treatment while the foreground stays at115%. Independent affine comparison agrees to below2e-14. Every seeded blob path and gradient stop remains unchanged. The backdrop gradient is still1% at center,3% at55%,8% at the edge. Actual PNGs show complete backdrop silhouettes and clear square-edge margins at all review sizes.

Each of the eight buildings has two closed, simpler rounded smoke bubbles. Each bubble silhouette uses three cubic segments. The second is offset by(9,-39) and scaled0.75. They read as two separate bubbles at160px and240px rather than a crowded cloud cluster. Isolated raster bounds show at least three entirely clear pixel rows between the bubbles at160px in both themes. The lower bubble aligns with its chimney mouth; overlaps at a mouth are coherently hidden by the chimney. No bubble is clipped by the canonical frame.

Original07 keeps the same chimney-base vertices and X coordinates while all three top vertices move down24units, shortening the shaft without detaching it from the roof. Its smoke base is correspondingly refitted. This gives the original factory pair clear static headroom. The shared belt silhouettes/supports and the17.5-unit parcel refit remain as inspected in v8.

All eight buildings retain roof-seated adjacent short/extended piston assemblies with canonical values10/22, connected rods and heads, angled status dots and no facade check. The seven newer factories have one flat roof plane,104-unit wall contours and76-unit doorway contours. Their input/result objects keep their canonical static size, contact the belt tops and remain opaque; supports meet projected undersides, and walls hide rear feed marks outside openings. The dots retain radius3.4 and spacing12; measured slopes match the bottom edges:0.22 on newer forms and22/99 on original07.

Normalized comparison against held v8 is exact for all nine canonical SVGs after excluding only the revised backdrops, smoke groups and original07 chimney. Thus the earlier targeted observations for bodies, loads, belts, piston pairs, gears, status rows, robot arms, pad and rocket geometry apply to the actual v9 source. These comparisons support the current observations; they do not convert either held revision into an earlier final approval.

Release Crew retains two articulated arms with coherent base/elbow/wrist joints and visible gripper-to-body contacts. Both bases sit on the low circular pad, which has no table or ground legs. Its body, nose and two fins are exactly four semantic assembly parts. The parked flame is hidden. The supplemental takeoff snapshot shows the same local flame silhouette and opaque inner cutout attached under the nozzle, with released arms. The flame reads clearly at the small/default sizes. The upper rocket is already beyond the snapshot top edge, as expected for this supplied takeoff element study; the isolated flame remains fully framed.

Accent stays on established load/bulb/rocket-cap/flame fills. Outlines, gears, status marks, checks, belts, supports, arms and pad retain ink/surface roles. Foreground occlusion remains opaque in both themes and with a second accent. No characters, decorative ground strokes, required contact corrections or important small-size readability defects were identified.

## Per-cell verdicts and exact current Factory source hashes

| Cell | Stable ID | Verdict and localized observations | SVG SHA256 |
| --- | --- | --- | --- |
| 07 · IDEA FACTORY | `idea-factory` | PASS. Shared input/output belts have coherent top/front faces and attached supports. The checked parcel stays seated after its17.5-unit refit; rear input-belt geometry is hidden by the wall. The tall flat building, larger arch and piston pair remain coherent. The chimney keeps its base while its top is24units lower. Two simple bubbles remain distinct and fully framed, with the smaller backdrop behind the unchanged foreground scale. | `852385e71af7aa1315a50cee04e4320b0d494403c7add159799caebd8ec919d5` |
| 08 · RELEASE CREW | `release-crew` | PASS. Two articulated ink/surface arms mount on the low circular pad; joints connect their links and grippers meet the rocket sides. The pad has no table or ground legs. Nose, body and two fins remain four recognizable assembly parts. The smaller backdrop fits. Parked flame is hidden; the matching flame geometry passes the separate supplied takeoff-pose inspection. | `5900b861dabb8ec64d8d029db0518e88453f4de1df8870de1841c9f25969f1ff` |
| 09 · BRIEF TO FEATURE | `brief-to-feature` | PASS. The folded brief and checked application remain distinct at160px and sit on their belts. The single flat roof and taller walls join consistently, the piston pair is roof-seated and the76-unit doorway aligns with the dispatch belt. Two simpler bubbles read separately above the chimney. Angled dots, output check and smaller complete backdrop remain clear. | `92c711d532ce61d659b8eb2963ee463f800faf4811bbf93017cebc8a76b27c31` |
| 10 · BUGS TO FIX | `bugs-to-fix` | PASS. Warning-marked input code and checked repaired code remain legible and opaque. The single flat roof supports both adjacent pistons without a raised block. Taller wall and doorway contours remain coherent. The two round bubbles have a visible gap, and the smaller backdrop stays inside the square. Status dots follow the facade bottom edge. | `17c48dbef1f8ee45ceff2ea2ccbdc107c1abac42d12d5b42f1c25f09b1af2427` |
| 11 · DATA TO REPORT | `data-to-report` | PASS. Layered table sheets remain distinct from the bound bar-chart report, with opaque overlaps and believable belt contacts. The tall flat-roof factory and larger doorway retain consistent construction. Two clear bubbles rise above the chimney without clipping. The piston pair, angled dots and smaller seeded backdrop retain good separation from the loads. | `f10bbf6c8dee74001151c6b9567ac6bbd4c7f5617d5cc48e5239af9e991979c7` |
| 12 · WIREFRAME TO INTERFACE | `wireframe-to-interface` | PASS. The crossed wireframe and finished interface keep their related layout and conveyor contacts at the small/default sizes. Both pistons sit directly on one flat roof; taller walls and the doorway remain coherent. The two smoke bubbles stay separate and readable, with clear backdrop margins. The gear and angled dots remain unobstructed. | `97bc877f08716da06dc0932aafff4546c76289bce4120e40644d32da483413da` |
| 13 · CODE TO TESTED BUILD | `code-to-build` | PASS. A source-code sheet becomes a checked build cube. The facade check remains removed while the cube check is retained. Single flat roof,104-unit wall,76-unit doorway, piston pair and belt supports remain coherent. The simpler smoke pair has a clear gap and fits. The smaller backdrop preserves the foreground scale and the bottom-edge-aligned dots. | `d7d851784c460b4538cca6610589890f00db745bfd2f3fa520419c483944ec1b` |
| 14 · DOCUMENTS TO ANSWER | `documents-to-answer` | PASS. Reference sheets, the checked answer and its supporting source tab preserve their opaque overlaps and belt contacts. The flat roof supports both pistons, with the chimney seated consistently. Two simple bubbles read separately at160/240px. Taller doorway, angled status row and the smaller complete backdrop remain clear. | `92194747e0cd35154cf6a5b460b2636dbe2143210ec391e6840592cea3ddd2ef` |
| 15 · CONTRIBUTIONS TO RELEASE | `contributions-to-release` | PASS. Both incoming code-contribution levels remain attached to their belts and lead to one integrated application. The tall single-plane flat roof and doorway remain coherent, and the two pistons keep their roof contacts. Two spaced bubbles fit clearly. The smaller backdrop, angled status dots and output masking preserve the scene meaning. | `2c9b07ccf60e4e9c634e4e8371dfb90b9f5688935d593a1e37a4aa6975d0b0e1` |

## Independent verification

- 54/54 canonical PNG RGBA hashes match supplied native expected hashes. Six canonical labeled sheets generated; six supplemental PNGs and their sheets also rendered. See `pixel-verification.json` and `reviewer-detail/supplemental-pixel-hashes.json`.
- 9/9 canonical strict SVG validators plus1/1 supplemental strict validator pass. See `reviewer-detail/validator-checks.json`.
- 184/184 fresh current-source overlap probes pass:180 canonical probes plus4 supplemental flame probes. These cover all16 smoke bubbles, all16 piston housings, walls, load silhouettes, belts, gears, hollow dots, rocket parts, pad, arm links/bases/joint caps, and the flame outer/inner fills. Intact interiors are alpha255 and hide injected rear magenta; removing the tested silhouette exposes exact magenta in the broken control. Dark probes use second accent#bb96ff. The original wall broken control removes its complete redundant opaque wall construction. See `reviewer-detail/opacity-checks.json` and the preparation/pixel-check scripts.
- 18/18 canonical foreground-only720px framing checks at115% pass with zero edge alpha. Both isolated flame-element edge checks also pass. See `reviewer-detail/framing-checks.json`.
- 54/54 isolated-backdrop edge checks pass: all nine cells, both themes, at160/240/720px have nonempty backdrops and zero edge alpha. See `reviewer-detail/backdrop-framing-checks.json`.
- 48/48 bubble-pair spacing checks pass across eight buildings, both themes and all three sizes; minimum clear gap at160px is3pixel rows. See `reviewer-detail/bubble-spacing-checks.json`.
- 9/9 source comparisons confirm unchanged geometry outside the stated revision scopes. Nine backdrop transform/seed/gradient checks, eight status-angle checks, all eight2-piston/2-bubble counts and all seven104-wall/76-door/single-roof checks pass. Original chimney-base equality and24-unit top movement verify. See `reviewer-detail/v8-focused-comparison.json`, `backdrop-transform-checks.json`, `dot-angle-geometry.json`, `factory-structure.json` and `original-chimney-change.json`.
- Flame local geometry is identical in the canonical and supplied pose sources; parked visibility is hidden and supplied-pose visibility is visible. Four canonical assembly parts verify. See `reviewer-detail/rocket-element-checks.json`.
- All41 unique catalog IDs bind correctly. The32 non-Factory hashes below exactly match previously approved v6 records. No new raster review of those32 carries is claimed.

## Exact approved carries outside Factory

| Cell | Stable ID | Carried approved SVG SHA256 |
| --- | --- | --- |
| 01 · DAILY BRIEFING | `daily-briefing` | `e5434320039864f73772ff4b641029f50c3feb5f36110d639da04b0030ba9081` |
| 02 · MESSAGE TRIGGER | `message-trigger` | `0f015b8d715f33f74199ac50053b3ef2aaf2672cdd50b25bf8a309f1e9c6314a` |
| 03 · TICKET TO TASK | `ticket-to-task` | `2dea4b675146359f232ba3dea0ba7f2c9881199f70a11098594b2c745e00cfa1` |
| 04 · SCHEDULED DISPATCH | `agent-dispatch` | `d4d89c01f6da42bf0207a57b9c704fa5fb35f66f64609cb4c2db54217990baf4` |
| 05 · OVERNIGHT RUN | `overnight-run` | `bf869f7d6f463591741ba6fc916c320bde837a6a8f38747e38ad8fcaa050433f` |
| 06 · RUN HISTORY | `run-history` | `b488a4d04ffc5987a3e4ef61c290baca7a425513669e4062b68007700166f1cb` |
| 16 · PAUSED WORKFLOW | `paused-workflow` | `8e2f12a041c4658cb5aae73c0ce29020ac3f69299f8fd75e727216303b0b1df7` |
| 17 · WORKFLOW DECISION | `workflow-decision` | `d88f65e3df24d8fe11f858321a12223852c06c4e3d1320983b17c90921cf5c18` |
| 18 · TEAM PLANNING | `team-planning` | `3ecd1d55c996d837d3d40e4e85668cdd333122a02c2a7396663cf1a8cf10297b` |
| 19 · PRODUCT ROADMAP | `product-roadmap` | `b9863648f3b19069285fb1885191cd5e23703f52979988a5d3e5ce8e788275b3` |
| 20 · GOAL COMPASS | `goal-compass` | `30485e526997e0ed05aff799850ee1982a6759c1f575a50e9fc2078d63b49b0f` |
| 21 · SCOPE LENS | `scope-lens` | `b6202b89962e84b0fecfa6c8a8dcf3848151e1bd74bd302db62f650681282f88` |
| 22 · TIME BLOCKS | `time-blocks` | `86456f9ff8b1326cb9a63a5e90af23d702862c5a4a91b6e2de4d00ad7abace63` |
| 23 · PRIORITY BALANCE | `priority-balance` | `84dc57b7d175598198e9c98ab63351da33c6f8df12fe9d5a19b53de0fcffe635` |
| 24 · PLAN SHELTER | `plan-shelter` | `72b7a2a0814d21a758c8988ffdce034c5323a980be4e9a641e1a1b53e6589560` |
| 25 · ROOM TO GROW | `room-to-grow` | `1442deb59bd66b1c424c834868b4c15eaadb0cc3957985ccc4370c9ef0b44fc9` |
| 26 · SUCCESSFUL LAUNCH | `successful-launch` | `491c22dfcbe96862f1c493ad3d1c6789ee5b59f8c8b071b0a084e207bd438b67` |
| 27 · MILESTONE REACHED | `milestone-reached` | `8a48c41adfade0d1aa30f0b0d8e23961b414b57bcc8a50705752b05c75392e88` |
| 28 · FINISH LINE | `finish-line` | `ea6f7682cea9ab9f14fbbc251fd22e797ff1db7a7d9a2429ae86617ff8ff41c3` |
| 29 · READY HANDOFF | `ready-handoff` | `13eb3d4abeb42ba0cf4f97f5dcbe627e3b28212ec8e6b4c11e6a58434f3b0010` |
| 30 · RELEASE WINDOW | `release-window` | `0457e75060c5365dd4660c415070e822a085869e3d3ba4afb8b66e0fc22b6b3e` |
| 31 · SIGNED AND SENT | `signed-sent` | `c7369d4cc2cb576ca888eda4a824dd119fa6738d55850a8d27ac933b32eacc44` |
| 32 · SOFT LANDING | `soft-landing` | `076efd4f99f2635dc7414165a60520f83101f8b56072ef417956db6ba86d2f9b` |
| 33 · LIVE BEACON | `live-beacon` | `840eafee53909188e4ba081031e733e5907cb8f432787def4ccdaf6ca2ee60cb` |
| 34 · DOCUMENT LIBRARY | `document-library` | `cbbef25e96c6fa26ee5bc48347e91545df49da341484ad401ca75d39ecea9a3e` |
| 35 · DOCUMENT SEARCH | `document-search` | `e8e0100496810030a494808d185bdd233e67c215b915f009c2b6996a1e4c3f22` |
| 36 · OPEN NOTEBOOK | `open-notebook` | `a57b512c18a0886ce47dab930a6b348a3e1688d587eb321cadecde355df42cef` |
| 37 · VERSION HISTORY | `version-history` | `843282544b5a9f41ffa796838e619e6815f32e4e6764496a65c0c745a818a4ad` |
| 38 · EMPTY INBOX | `empty-inbox` | `35fefde0fc8d94d400773b307dd604956df28010947c520cb2d766f2c6ff874a` |
| 39 · TEAM CONVERSATION | `team-conversation` | `5cbf6098be115314299cc21ba4bec990f7ae3705ad4ca408ec86d8448706fc44` |
| 40 · NOTIFICATION BELL | `notification-bell` | `093688d4df391abbf865cb53790b3b96b0cbfe11ad4e22013a2a973cc1a37caf` |
| 41 · OUTGOING MAIL | `outgoing-mail` | `d4bfe0a71fd6711d34b070824db733e53386d4e796a145733d409f5d065d4cb8` |

## Approval boundary and handoff

The static illustration gate is satisfied for the nine exact v9 Factory hashes above, together with the32 exact non-Factory carries forming the approved41-source catalog. There are zero open localized redraw findings. V7/v8 remain held historical evidence; v9 is the current final static approval. The supplied flame construction study also passes within the element scope described above.

The reported runtime wrapper-centering fix and owner motion/build/package/test results are outside the frozen SVG packet and were not independently rerun here. This report verifies the artwork and centered raster recipe; it does not approve the complete animation timeline, growing/rising/fading smoke phases, moving-load entry/exit, arm assembly sequence, full rocket offscreen departure, loop seams or lifecycle cleanup. Those runtime gates remain with the owner.

No static-artwork blocker remains for the existing authorized commit/push delivery flow once its normal repository gates are satisfied. This reviewer made no app source, skill, approval JSON, commit, push or delivery-state change; only local imported evidence, inspection artifacts and this report were written.
