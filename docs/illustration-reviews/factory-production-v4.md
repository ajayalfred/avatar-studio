# Factory production v4 — independent static illustration review

**PASS: all 9 Factory cells. No required redraw remains.**

The final 41-scene static catalog is approved as eight changed Factory drawings reviewed here plus 33 exact-hash prior carries. The nine Factory cells comprise those eight changed drawings and the unchanged Release Crew rocket; the remaining 32 catalog entries carry their prior static approvals. This approval binds only the source hashes listed below.

Reviewer: Illustration Review Agent, session `77290926293501`. Completed: `2026-11-30T04:26:06Z`. Frozen manifest: `2026-11-30T04:17:09.105Z`.

## Evidence binding

- V4 compressed payload: 20,984 bytes; verified SHA256 `876e20f2dd91dd76a8e229ee169a86e10045ca8a33efa12c0aac9a6177d2d8b4`. All five chunks decode successfully.
- Frozen nine-scene manifest SHA256: `c4ea0afa647afb1dbabe1219d7f7ef153a4ea92a8ba70296cc525754cad28e5f`. All nine SVG file hashes match it.
- Full 41-scene hash-list SHA256: `6fa9d267105cdda09bfdf44841c6cb391509a263e0996919cbeba64f164651e4`. It contains 41 unique stable IDs and agrees with the nine reviewed hashes.
- Supplied 54-image expected RGBA hash-list SHA256: `acd00ea30fa8e12c06f956ce943731142a3872fe482b14a5f7b37c77e1a5f062`.
- Supplied render recipe SHA256: `b60603b768617ff7fb087ae37e48f5a526b4d70132d031cf51d9fbace3675d06`. The recipe is identical to v3 and was inspected before execution.
- Imported review root: `.isaac/import/factory-production-v4/`. Actual PNGs were generated locally from the frozen SVGs with `node render.mjs --sharp-module /Users/ajay.alfred/.npm/_npx/8b377f6eec906bc4/node_modules/sharp`. No browser, download or installation was used.

## Actual visual and geometry findings

Inspected all nine cells on actual labeled 160px and default-240px PNG sheets in both themes. Inspected the eight changed building drawings individually at 720px in both themes; Release Crew retains its exact previously inspected enlarged geometry and was also inspected in the v4 small/default sheets. All 54 individual PNGs were reconstructed at 160/240/720 in light and dark, with Factory artwork at 115% and stroke widths 1.8/1.0.

The revised gears have six broad teeth and 24 polygon vertices, approximately 13-unit outer radius, and one 3.9-unit hub circle. The contour is clearly gear-like at 160px and stays separated from its hub. All eight status rows have three radius-3.4 dots, 12-unit center spacing and exactly zero canvas-Y spread after composing the facade transforms. The facade shear is countered for placement, so each row is horizontal in the canvas; the dots remain individually distinguishable at 160px and 240px in both themes. One solid and two hollow ink/surface dots provide a clear static status grouping. No accent is used on these mechanisms.

All eight building facades keep clearance between gears, dots, meaningful checks and load silhouettes. House, Works and Hall roof configurations remain coherent. Piston housings, rods and heads connect; the bases meet the roof or raised roof block. Rear roof lines do not continue through piston bodies. Chimneys meet the roof and puffs align over their mouths with a small steam gap. The puff is an intentional separated cloud, with no stray connector or detached chimney fragment.

The v3-to-v4 source comparison, with reference-consistent ID normalization, becomes exactly equal for all nine SVGs after removing only the gear and status-dot scopes. Consequently all roof, piston, cloud, building, load, belt, masking and backdrop geometry is unchanged from v3; the focused v3 roof findings and its 36 passing roof-mask probes carry to v4. V3 itself remains held/superseded and receives no retrospective final approval.

Input and output loads remain seated on their conveyor top planes; supports attach to belt undersides. Foreground walls conceal rear feed marks outside the actual openings, while dispatch openings remain clear. Seven new scenes retain accent fills on their input/output loads; building walls, roofs, mechanisms, belts, checks and supports use ink/surface. Idea Factory keeps its bulb accent and Release Crew its approved cap treatment. No characters, freestanding ground lines or decorative floor strokes appear. Distinct seeded backdrops retain the 118.8% scale and 1% center / 3% at 55% / 8% edge gradient treatment. No foreground clipping or small-size loss of the main input/result distinction requires a redraw.

## Per-cell verdicts and exact Factory source hashes

| Cell | Stable ID | Verdict and localized observations | SVG SHA256 |
| --- | --- | --- | --- |
| 07 · IDEA FACTORY | `idea-factory` | PASS. The original bulb, hopper, building, incoming belt and checked parcel retain their established relationship. The roof piston sits on the roof, the cloud aligns above the chimney mouth, and the new broad gear and three level dots stay subordinate to the idea-to-result story. Front wall masking and parcel-to-belt contact remain intact. | `f5ebd39b4ac8bb0633bc6b0c8d45dcec313b9036fc436839dadd4689c21f2cf8` |
| 08 · RELEASE CREW | `release-crew` | PASS, exact-hash carry from v2. The rocket, fins, code window, launch platform and attached supports remain coherent. The approved accent cap and opaque body are preserved; the cell stays second in Factory. No building mechanism is added to this anchor. | `471bc30f18e100bfd9714ec9a699da49d0e2cc1d9f438cc0bbce83ce87667f9f` |
| 09 · BRIEF TO FEATURE | `brief-to-feature` | PASS. The folded requirements brief and checked application are distinct at 160px. The pitched Build House has joined roof planes and walls; its piston housing, rod and head connect, with the cloud aligned over the chimney. The level status row and broad gear clear the facade edges. Loads sit on their belts and the dispatch opening remains readable. | `361108017aba698ae55a0feb0321c61946604539276575f5cf66910891d41368` |
| 10 · BUGS TO FIX | `bugs-to-fix` | PASS. Warning-marked code becomes checked code, with the warning and result check still distinguishable at 160px. The Works roof supports one piston directly and the other on its raised block. Both housings mask underlying seams. The gear and level dots remain separate from the input/output marks; both sheets contact their belt planes. | `37162c21f6d247d685b83386c1817e26e01fd77b7851ba26c9ee8fd5dc45c38f` |
| 11 · DATA TO REPORT | `data-to-report` | PASS. Layered table sheets become a bound chart report with an identifiable bar chart. The report binding and lower edge contact the output belt. The House roof, piston and chimney retain coherent seating; the puff stays above its mouth. Larger level dots and the simplified gear read without obscuring the data-to-report relationship. | `04fdf5cc2e3e75cfbb0b75cc3e1f76bf7bbfb73c943ecd4f31cacba9e9216075` |
| 12 · WIREFRAME TO INTERFACE | `wireframe-to-interface` | PASS. The crossed wireframe regions and finished interface remain a recognizable before/after pair with related layout. The Works piston pair seats on the roof and raised block, and the cloud aligns with the chimney. The three horizontal dots and broad gear remain clear at 160px and 240px. Wall and load silhouettes hide rear belt marks. | `c69d4ab2c497d4b16379ff2506f06517e63de8a8d5ee8880d6de40ab7ce6a81c` |
| 13 · CODE TO TESTED BUILD | `code-to-build` | PASS. A folded source-code sheet becomes a checked software-build cube. The Hall roof planes join consistently; the piston base and chimney meet their roof surfaces without exposing rear roof lines through their bodies. The facade check is separate from the three level status dots. Cube bottom edges meet the dispatch belt and preserve the intended volume. | `aa373bbfbedd983f4672af47bac67f3419c7721ac353f18a519b34d546a6f39e` |
| 14 · DOCUMENTS TO ANSWER | `documents-to-answer` | PASS. Reference sheets become a checked answer sheet with its smaller supporting source sheet. The overlapping document silhouettes remain opaque and the result rests on its belt. The House piston and chimney/cloud align coherently. The larger status dots and broad gear stay readable without competing with the answer check. | `d49557b0d3c6e71c897c243d38f139adb2343020621e1bec2abdcee37812f2ae` |
| 15 · CONTRIBUTIONS TO RELEASE | `contributions-to-release` | PASS. Separate code contributions enter from the left and one integrated application emerges on the right. Both input levels remain attached to their feed belts; the result sits on the output belt. The Hall roof supports its piston and chimney with no rear seam leakage. Horizontal dots and the simpler gear preserve the contribution-to-release meaning at small sizes. | `0e77c0a33d5afeaa2ded442611847cff996503e64480678f0b6b50f513e49ccb` |

## Independent verification

- 54/54 reconstructed individual PNG RGBA hashes exactly match the supplied native expected hashes, covering every cell, size and theme. Six labeled sheets were generated. The pixel-hash match establishes faithful reconstruction; the actual visual findings above establish the artwork verdict.
- 9/9 strict SVG palette/reference validators pass using the project-local themed-ink-scenes validator.
- 8/8 status rows pass exact composed-coordinate measurements: radius 3.4 for each dot, X spacing 12/12 and Y spread 0.0. All eight gear polygons contain 24 vertices. See `reviewer-detail/dot-gear-geometry.json`.
- 78/78 independent foreground overlap probes pass: 39 targets in both themes, covering all cells, input/result loads, front walls, anchor foregrounds, all eight gears and all eight hollow status groups. Intact samples are alpha 255 and hide an injected rear magenta mark; removing the tested silhouette exposes that mark in the broken control. Dark probes use a second accent, `#bb96ff`, to check paint inheritance. See `reviewer-detail/opacity-checks.json` and `probe-inputs.json`.
- 36/36 earlier independent roof-mask probes carry from unchanged v3 geometry: eight clouds and ten piston housings, each in both themes, with rear-mark injection, broken controls and the second dark accent. These probes were performed for v3 and were not rerun as new v4 probes. See `../factory-production-v3/reviewer-detail/roof-opacity-checks.json` and v4 `reviewer-detail/v3-focused-carry-comparison.json`.
- 18/18 foreground-only 720px edge checks pass at 115%: all canvas-edge alpha maxima are zero in both themes. This isolates the foreground from the intentionally large backdrop. See `reviewer-detail/framing-checks.json`.
- The full41 list has 33 exact SHA256 matches against the previously approved v2 full catalog: unchanged Release Crew plus the following 32 non-Factory sources. Their static approvals carry by exact hash; no new raster review of those 32 is claimed.

## Exact prior carries outside Factory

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

This is the actual final static per-cell verdict for the frozen v4 hashes. There are zero open localized redraw findings. The nine Factory hashes above and 32 carried hashes form the complete approved 41-source static set. V2 remains historical; v4 is the current static approval.

Future animation of all nine scenes, motion lifecycles, replacement of the old animated Factory section, package behavior and the combined delivery bundle require their own verification. Owner-reported app/package/test results have not been represented as independent runs in this report. Exact static geometry may be used for that motion work; this report does not approve unseen motion frames or changed geometry.

Repo Pusher HOLD remains in force for the new full bundle. No commit, push or delivery request is issued. No app source, skill, approval JSON or repository delivery state was edited; only local imported review artifacts and this report were written.
