# Factory production v5 — independent static illustration review

**PASS: all 9 Factory cells. No required redraw remains.**

The frozen v5 static set passes the latest request for two adjacent pistons directly on each of the eight building roofs, removal of the Works raised block, and two chimney puffs. This approval covers the nine Factory hashes listed below. The full 41-source static catalog consists of eight changed Factory sources reviewed here plus 33 exact approved carries: the unchanged rocket and 32 non-Factory sources.

Reviewer: Illustration Review Agent, session `77290926293501`. Completed: `2026-11-30T05:05:12Z`. Frozen manifest: `2026-11-30T04:55:57.252Z`.

## Evidence binding

- Gzip JSON transport: 21,576 bytes; SHA256 `a9c8799682e214cf0a664e81183202b45f243e5080d74929fd680da7d5900adf`. All five parts reconstruct 28,768 base64 characters; decompression and extraction succeeded.
- Nine-source manifest SHA256: `44c0b3dd98c448c7b90acc2dc5ad7b54a09d0195ec7c5f2941733a4ed55cd976`. All nine actual SVG file hashes match the frozen manifest and full catalog.
- Full 41-source catalog SHA256: `1d3df23ad1438f4355f1d6748fa3c0b2a7a1b9335c87e443182409004cf5a294`. It contains 41 unique stable IDs; 33 hashes exactly match the approved v4 catalog.
- Supplied 54-image expected RGBA hash-list SHA256: `9186abc7a99565e6b93b2c6e4591d2b8c874adfc66fc8c03fcb14ba263a25f91`.
- Supplied render recipe SHA256: `b60603b768617ff7fb087ae37e48f5a526b4d70132d031cf51d9fbace3675d06`. Recipe and SVG resolver are byte-identical to the inspected v4 versions.
- Imported at `.isaac/import/factory-production-v5/` on the reviewer Mac. Reconstructed actual PNGs with `node render.mjs --sharp-module /Users/ajay.alfred/.npm/_npx/8b377f6eec906bc4/node_modules/sharp`. No browser, download or installation was used.

## Actual inspection and focused findings

Inspected all nine cells on actual labeled 160px and default-240px sheets in both themes, then all eight changed building drawings individually at 720px in both themes. Release Crew retains its exact approved enlarged artwork and was inspected in the new small/default sheets. All 54 individual PNGs were generated at 160/240/720, light stroke 1.8 / dark stroke 1.0, using the required 115% Factory crop. The two-puff treatment was also inspected in enlarged nearest-neighbor crops of the actual 160px raster for the shared roof families.

Each building has two adjacent, complete piston assemblies. Housings meet the roof face; rods connect housings and heads. The short and extended rods remain distinguishable, and adjacent heads do not conceal one another. The flat Works roof no longer has the raised block: both pistons sit directly on the roof. House and Hall roof edges/ridges remain coherent, with rear seams hidden where a housing overlaps them. The original Idea Factory pair clears the hopper and roof edge. No housing floats, no raised footer remains, and no new mechanism obscures the main input/output objects.

Each chimney has two instances of the existing cloud artwork: the smaller upper puff and larger lower puff read as a stacked pair. They stay aligned with the chimney emission area and fully inside the 115% crop. Their opaque fills hide rear marks in both themes; the outlines stay separate from the chimney body. The pair is still recognizable at 160px and 240px. These are static poses; emission timing, disappearance and alternation are outside this verdict.

After removing only the changed roof-mechanism scopes, the old Works block and the new load-foot metadata, normalized v4/v5 SVGs are exactly equal for all nine scenes. Gear and status groups also compare exactly after consistent ID normalization. Thus the six-tooth gear geometry, radius-3.4 dots, 12-unit spacing and perfectly horizontal canvas centers carry unchanged from v4. The added load base/height metadata has no visible drawing effect. Building bodies, existing roof planes, chimneys, loads, belts, supports, masks and backdrops outside the requested mechanism scopes retain their prior geometry.

Loads still contact the conveyor top planes, supports attach to belt undersides, and foreground walls conceal rear belts outside actual openings. Accent remains on the input/output loads in the seven newer scenes, with the approved Idea Factory bulb and Release Crew cap treatment retained. Roof mechanisms, checks, outlines, belts and supports use ink/surface. No characters or freestanding decorative floor strokes were introduced. The distinct 118.8% backdrops and 1% center / 3% at 55% / 8% edge stops are unchanged. No localized redraw or important framing defect was identified.

## Per-cell verdicts and exact Factory hashes

| Cell | Stable ID | Actual verdict and localized observations | SVG SHA256 |
| --- | --- | --- | --- |
| 07 · IDEA FACTORY | `idea-factory` | PASS. Two adjacent piston assemblies sit directly on the original flat roof, with distinct short/extended rods and separate heads; neither interferes with the hopper or roof edge. Two cloud puffs remain above the chimney and inside the frame. The bulb, checked parcel, conveyor contacts, gear and level status row retain their approved reading. | `1cebe7209ccebfe3516e677b66238ca10b10eaa993d0825b79318ee229beaac1` |
| 08 · RELEASE CREW | `release-crew` | PASS, exact-hash carry from v4. The rocket, fins, code window, approved accent cap, platform and attached supports are unchanged. The anchor stays second in Factory; no piston or puff was added. | `471bc30f18e100bfd9714ec9a699da49d0e2cc1d9f438cc0bbce83ce87667f9f` |
| 09 · BRIEF TO FEATURE | `brief-to-feature` | PASS. The House roof supports both adjacent housings directly, with joined rods/heads and enough clearance from the roof ridge and chimney. The two puffs read as a stacked emission pair. The folded brief and checked application remain distinct and seated on their belts at 160px and 240px. | `df846fcf822f028f87d60571b40d025d1e71814843dd1b7d298171f0f1029600` |
| 10 · BUGS TO FIX | `bugs-to-fix` | PASS. The Works raised footer/roof block is gone; both housings now sit directly on the broad roof. The short and extended assemblies remain visibly separate from each other and the chimney. Both puffs fit; warning-code input and checked-code output stay readable with intact belt and doorway masking. | `6f6ba8012b5c119bf6372e0d36eb1dfc844030119fa394ef188c28d6a2df71d8` |
| 11 · DATA TO REPORT | `data-to-report` | PASS. Both House pistons rest on the roof face, with separate heads and clear chimney/ridge relationships. The two puffs stay above the mouth without clipping. Layered table inputs and the bound chart report retain opaque overlapping silhouettes, visible bar-chart meaning and contact with the conveyor tops. | `3c9b401cb789756a953bcc78a523fe3823874f90391cfbc1cc3d607cae782102` |
| 12 · WIREFRAME TO INTERFACE | `wireframe-to-interface` | PASS. The Works block is removed and the paired short/extended pistons seat directly on the roof without floating or crossing the chimney. Both cloud puffs remain discernible. The crossed wireframe and corresponding finished interface retain their before/after distinction and do not compete with the larger mechanism pair. | `1cb69a9502954cb49e0c8d960640a4efcf7e5a8322de1b5329a82e73099e62ff` |
| 13 · CODE TO TESTED BUILD | `code-to-build` | PASS. The Hall roof planes remain coherent around the two adjacent housings; rear roof seams stop behind their opaque bodies. Distinct short/extended rods and heads clear one another, the chimney and its two puffs. The source sheet, facade check, horizontal dots and checked build cube remain separate and legible. | `6129951942253ef992cbe9b367c4052708caeb44bb2aff276a88a82124111888` |
| 14 · DOCUMENTS TO ANSWER | `documents-to-answer` | PASS. Both House housings sit directly on the roof; rods and heads connect with clear neighboring outlines. The two puffs align over the chimney and remain framed. Reference sheets, checked answer and smaller supporting source sheet keep their opaque overlaps and belt contacts; the gear and dots are unchanged. | `397135b53808cafde212f1da1c06e98f45d5c4c6cb4bee4b5c658f6ebbb186e2` |
| 15 · CONTRIBUTIONS TO RELEASE | `contributions-to-release` | PASS. Both Hall pistons sit directly on the roof with separate short/extended rods and no rear seam through their housings. Two puffs stay above the chimney and inside the crop. The two incoming contribution levels and single integrated application remain attached to their belts and readable at 160px and 240px. | `12a95398ceb61efa9019a5b3a9c4f656fbe4f7445367a7dc6d0e2a23747792d5` |

## Independent verification

- 54/54 actual locally generated individual PNG RGBA hashes exactly match the supplied native expected hashes. Six labeled review sheets were generated. See `pixel-verification.json`.
- 9/9 strict SVG palette/reference validators pass using `.agents/skills/themed-ink-scenes/scripts/validate-svg.py`.
- All eight buildings contain exactly two pistons with canonical raised values 10 and 22, exactly two puffs, and zero `factory-roof-vent` raised blocks. See `reviewer-detail/roof-geometry.json`.
- 9/9 normalized source comparisons confirm the scope of the visible changes and unchanged gears/status geometry. V4 dot-coordinate measurements carry because the dots and their ancestor placement are unchanged. See `reviewer-detail/v4-focused-comparison.json`.
- 142/142 fresh overlap probes pass on v5: 71 targets in both themes. The 32 roof targets cover all 16 piston housings and all 16 puffs; the other 39 cover the existing body/load, gear, hollow-status and rocket targets. Each intact interior is alpha255 and hides an injected rear magenta mark. Removing the tested opaque silhouette exposes the exact magenta broken control. Dark probes use a second accent, `#bb96ff`, to check paint inheritance. See `reviewer-detail/opacity-checks.json`, `probe-inputs.json`, `prepare-checks.py` and `run-pixel-checks.mjs`.
- 18/18 fresh foreground-only 720px edge checks pass at 115%: the maximum foreground alpha on every canvas edge is zero in both themes. Backdrops are removed only in this diagnostic so their intentional extent does not mask foreground clipping. See `reviewer-detail/framing-checks.json`.
- Full catalog: 41 unique source IDs, all nine current Factory hashes present, and 33 exact SHA256 carries against approved v4. No new raster inspection of the 32 non-Factory carries is claimed.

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

The actual final static verdict is PASS for every frozen v5 Factory cell, with zero open localized redraw findings. The nine Factory hashes and 32 exact non-Factory carries above form the complete approved 41-source static set. V4 remains a historical approval; v5 is the current static approval.

Motion verification remains with the owner. This report does not approve shrink-in/grow-out behavior, moving-load top clearance, outgoing wall-mask release, piston alternation, puff emission/disappearance, loop seams, lifecycle cleanup, package behavior or the combined delivery bundle. The static 10/22 rod poses and load-foot metadata provide no independent proof of those behaviors. Owner-reported motion checks have not been represented as reviewer-run tests.

Repo Pusher HOLD remains in force; no commit, push or delivery request is issued. No app source, skill, approval JSON or repository delivery state was edited. Only imported review files, local inspection artifacts and this report were written.
