# Factory production v6 — independent static illustration review

**PASS: all 9 Factory cells. No required redraw remains.**

The frozen v6 set passes the latest request for smaller complete Factory backdrops, status dots angled with each facade bottom edge, and removal of the Code to Tested Build facade check while retaining output checks. All nine Factory source hashes are changed and receive current static approval here, including Release Crew whose foreground is unchanged but backdrop is revised. The remaining 32 catalog sources carry their exact prior approvals, forming the full 41-source static set.

Reviewer: Illustration Review Agent, session `77290926293501`. Completed: `2026-11-30T05:21:17Z`. Frozen manifest: `2026-11-30T05:14:00.630Z`.

## Evidence binding

- Transport: 21,611 gzip JSON bytes; verified SHA256 `57245f1cc44050f57818d68bb63facec6f839d46bbf527887a76ff101105df24`. All five parts reconstruct 28,816 base64 characters and decompress successfully.
- Frozen nine-source manifest SHA256: `4c3f129b04a14cac7fc64785bfcd8bc7b279cbad8eca6d7b7b9094f27a836f54`. All nine actual SVG file hashes match the manifest and full catalog.
- Full 41-source catalog SHA256: `9199b84c09b68c604490c47c23054fdedead5329f73dee50977aac54752c069b`. There are 41 unique stable IDs, with nine changed Factory hashes and 32 exact approved v5 carries.
- Expected 54-image RGBA hash-list SHA256: `b50a30c446e099f4faceee14f2df295fb72e8bc15ffc3da9529dcf4b0944bb77`.
- Render recipe SHA256: `b60603b768617ff7fb087ae37e48f5a526b4d70132d031cf51d9fbace3675d06`. Recipe and SVG resolver are byte-identical to v5.
- Imported at `.isaac/import/factory-production-v6/` on the reviewer Mac. Actual PNGs generated locally with `node render.mjs --sharp-module /Users/ajay.alfred/.npm/_npx/8b377f6eec906bc4/node_modules/sharp`. No browser, download or installation was used.

## Actual review and focused findings

Inspected all nine cells on actual labeled 160px and default-240px sheets in both themes, then all nine individual 720px images in both themes. The 54 individual images use light stroke 1.8 / dark stroke 1.0 and the required 115% foreground framing. This includes fresh enlarged inspection of the rocket because its backdrop changed.

All nine backdrops now fit fully inside the square, with continuous silhouettes and visible side clearance at the review sizes. The original scene-seeded shapes and 118.8% transform remain intact. The added inverse gallery transform is applied to the backdrop path only: translate around canvas center (200,200), scale by 0.8695652173913044, then apply the original scene backdrop transform. Composing this with the gallery scale 1.15 reproduces the original 118.8% backdrop treatment without the extra Factory enlargement; the maximum affine-matrix comparison error is below 3e-14. This verifies the effective Automation-style treatment rather than relying on the old exact transform string. Distinct seed shapes still have their own bounds. Gradient stops remain 1% center, 3% at 55%, and 8% edge. Foreground scale remains 115%.

The eight building status rows now follow their visible facade bottom edges. Each row has constant local CY, radius 3.4 and 12-unit local X spacing; the facade projection supplies the angle. All seven newer forms measure slope 0.22, and original Idea Factory measures 22/99. The largest measured dot-versus-wall slope error is below 4e-15. The former requirement for horizontal canvas rows is superseded by this latest angled-row request. At 160px and 240px, the three dots remain individually distinguishable and clear of the gear and meaningful load marks.

The only former facade check, in Code to Tested Build, is removed. All eight status/gear facade groups have no remaining standalone check path. The output cube check is retained, as are the established result checks elsewhere. The accessible description for Code to Tested Build also changes to describe gear/status processing instead of the removed inspection check.

After excluding the requested backdrop/status changes, the small original facade-shear adjustment, the removed Code to Tested Build facade path and its corresponding description update, all nine normalized SVGs compare exactly to v5. Local gear geometry is unchanged. The original facade projection is now exactly 22/99 instead of 0.22; this is the stated small adjustment, with no change to foreground scale. Roof piston pairs, the two existing-art puffs per chimney, loads, belts, supports, openings, opaque masks and remaining foreground geometry retain their v5 construction.

All eight building cells retain two adjacent roof-seated pistons with distinct short/extended rods and joined heads; the Works raised block remains absent. Chimneys and paired puffs remain coherent and framed. Loads meet conveyor top planes, supports attach to undersides, and front walls hide rear feed marks outside actual openings. Accent remains on the established load/bulb/cap fills; mechanism outlines, checks, belts and supports retain ink/surface roles. No characters or decorative ground lines appear. No localized redraw or important small-size clarity defect was identified.

## Per-cell verdicts and exact Factory hashes

| Cell | Stable ID | Actual verdict and localized observations | SVG SHA256 |
| --- | --- | --- | --- |
| 07 · IDEA FACTORY | `idea-factory` | PASS. The smaller complete backdrop has visible clearance from the square edges while the factory, bulb, hopper and conveyors keep their size. Three distinct dots now follow the original wall bottom slope 22/99; the tiny matching facade-shear change stays coherent. Both direct-roof pistons and both chimney puffs retain their seating, clearance and opaque masks. The checked output parcel remains unchanged. | `177b9c85ee8253f9a03f3c217dd6023e6a57b5588a2c6916c9be2659ce12e2aa` |
| 08 · RELEASE CREW | `release-crew` | PASS. The revised backdrop fits inside the square in both themes, with the original foreground rocket and platform scale preserved. Rocket silhouette, fins, code window, accent cap and attached platform supports retain their geometry. No building status dots or facade check are added to this anchor. | `e90b999d5178fe3ff4f1dce43f0e146a9f89f66251f27121590ed4926520b9fb` |
| 09 · BRIEF TO FEATURE | `brief-to-feature` | PASS. The complete smaller blob fits behind the unchanged House composition. Three status dots remain distinct at 160px and follow the facade bottom edge at slope 0.22. The folded brief and checked application retain their belt contacts and visible before/after meaning. Both adjacent roof pistons, chimney and two puffs stay coherent. | `b2ff997d409cac407014f5404d7cc74077993ef289d7589192e445736a222b4d` |
| 10 · BUGS TO FIX | `bugs-to-fix` | PASS. The reduced backdrop has no side crop, and the Works body and loads retain the 115% foreground framing. The status row matches the facade bottom slope 0.22. Both pistons remain directly on the roof with no raised block; both puffs stay framed. Warning-marked input code and the checked repaired-code output remain readable. | `26682c7477c1880dbfc09c1c9d465750d6179a5cf38851c64db3b4b931af5a7b` |
| 11 · DATA TO REPORT | `data-to-report` | PASS. The smaller distinct backdrop fits within the square without changing the House or load size. The status row follows the wall edge at slope 0.22 and stays clear of the gear. Layered table sheets, bound chart report, belt contacts and doorway masking are intact. Both direct-roof pistons and both puffs retain their v5 construction. | `5f348c17553f0afa113613fc430e1677a0ad3c721abbd14b1ff00568a8f99c6a` |
| 12 · WIREFRAME TO INTERFACE | `wireframe-to-interface` | PASS. The smaller backdrop fits fully behind the unchanged Works scene. The three dots follow the facade bottom slope 0.22 and remain readable beside the gear. Crossed wireframe regions and the finished interface keep their related layout and conveyor contacts. The two roof-seated pistons and paired puffs remain clear and coherent. | `fdc333f6de733055fec136c2df4cc04f0cbecbcfde19d7383bd8d41b392b5305` |
| 13 · CODE TO TESTED BUILD | `code-to-build` | PASS. The facade inspection check is removed, leaving the gear and status row; the separate output-cube check remains. Dots match the wall bottom slope 0.22. The smaller backdrop fits without shrinking the Hall, input sheet or checked cube. Both direct-roof pistons, roof seams, chimney/puffs and load masks retain their v5 geometry. | `96038f31a0e4e0dd63fddf9af2f966d56248ea87fe6e5b77936f294de0f53f47` |
| 14 · DOCUMENTS TO ANSWER | `documents-to-answer` | PASS. The smaller backdrop fits without cropping or changing the foreground size. The three dots follow the facade bottom slope 0.22, with the gear kept separate. Input reference sheets, checked answer and supporting source sheet preserve their opaque overlaps and belt contacts. The roof pair and two puffs remain intact. | `12fb6dcc64e0df637204d1527b8c0f127e0abc6cff882fcf8483b19f32b5ce77` |
| 15 · CONTRIBUTIONS TO RELEASE | `contributions-to-release` | PASS. The complete reduced backdrop fits behind the Hall and its two incoming contribution levels. Three dots align with the wall bottom slope 0.22; the integrated application and belt contacts remain clear. Both pistons stay directly on the roof, and both chimney puffs remain framed with no seam leakage or foreground clipping. | `2cf97b9d1c2caeb200dc0a197c967d0c9be4d3125f529f17e04ed4c756c2cbe4` |

## Independent verification

- 54/54 actual locally generated individual PNG RGBA hashes exactly match the supplied native expected hashes. Six labeled sheets generated. See `pixel-verification.json`.
- 9/9 strict editable SVG palette/reference validators pass. See `reviewer-detail/validator-checks.json`.
- 9/9 backdrop transform/shape/gradient checks pass: the inverse gallery prefix composes to the prior 118.8% treatment, all seeded paths are unchanged, and all gradient stops are unchanged. See `reviewer-detail/backdrop-transform-checks.json`.
- 8/8 status rows match their actual wall bottom slopes to floating-point precision, preserve radius 3.4 and local spacing 12, and contain no standalone facade check path. Local gear geometry is unchanged. See `reviewer-detail/dot-angle-geometry.json`.
- 9/9 source comparisons confirm unchanged geometry outside the specified revision scopes and the corresponding Code to Tested Build description. See `reviewer-detail/v5-focused-comparison.json`.
- 142/142 fresh overlap probes pass on current v6: 71 targets in both themes, including all 16 piston housings and all 16 puffs, body/load silhouettes, every gear, hollow status circles and the rocket. Facade sample points were reprojected for the changed angles. Intact samples are alpha255 and conceal an injected rear magenta mark; removing the tested opaque silhouette exposes the exact magenta broken control. Dark probes use second accent `#bb96ff`. See `reviewer-detail/opacity-checks.json`, `probe-inputs.json`, `prepare-checks.py` and `run-pixel-checks.mjs`.
- 18/18 foreground-only 720px edge checks pass at 115%; every canvas-edge alpha maximum is zero. See `reviewer-detail/framing-checks.json`.
- 54/54 isolated-backdrop edge checks pass: all nine cells at 160, 240 and 720px in both themes have zero alpha at every canvas edge and a nonempty visible backdrop. This independently confirms the smaller backdrops have no side crop at any review size. See `reviewer-detail/backdrop-framing-checks.json`.
- Full catalog: all nine reviewed hashes are present, there are 41 unique IDs, and the 32 non-Factory entries below exactly match the approved v5 hashes. Their static approvals carry by exact hash; no new raster review of those 32 is claimed.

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

## Approval boundary and delivery status

This is the actual final static PASS for each frozen v6 Factory cell, with zero open localized redraw findings. The nine Factory hashes plus 32 exact non-Factory carries above are the complete approved 41-source static set. V5 remains historical; v6 is the current static approval. Earlier horizontal-dot approvals are superseded by the latest request for rows parallel to the wall bottom edges.

Motion verification remains separate with the owner. This static review does not approve shrink-in/grow-out behavior, moving-load clearance, outgoing wall-mask release, piston alternation, puff disappearance/reforming, loop seams, lifecycle cleanup, package behavior or the combined delivery bundle. Owner-reported motion checks are not presented as independent reviewer runs.

Repo Pusher HOLD remains in force. No commit, push or delivery request is issued. No app source, skill, approval JSON or repository delivery state was edited; only local imported review files, inspection artifacts and this report were written.
