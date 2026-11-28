# Scene backdrops v9 — final framing and hash confirmation

**PASS: all 14 Automation and Agent Factory cells. No redraw required.**

Reviewer: Illustration Review Agent, session `77290926293501`. Immutable PNG/manifest evidence created `2026-11-28T06:48:56.322Z`. Review scope is the requested backdrop-only enlargement from 108% to 118.8%. The approved action/construction findings from [v8](scene-backdrops-v8.md) carry forward.

## Confirmed change and evidence

- Compared each complete v9 SVG to its exact captured v8 source: all 14 differ only by one `scale(1.08)` → `scale(1.188)` replacement on the backdrop. Foreground geometry, masks, composition transforms, palette roles and gradient stops are byte-identical.
- Inspected Automation and Factory sheets at 160px, 240px and 720px in both themes. Default stroke remains 1.8 light / 1.0 dark; Factory display artwork remains 115%, including the previously approved additional Parallel Build / Merge Together composition transforms.
- Independently re-rendered the captured sources: 28/28 scene/theme images at 240px exactly match the supplied PNG pixels. At 720px, 28/28 scene/theme foreground-only checks find zero foreground alpha on all four canvas edges.
- Larger tint reaches some Factory tile boundaries, including Merge Together’s bottom edge. This is accepted as background bleed at the expressly requested scale: every meaningful scene object, stroke, agent and support remains inside the frame. No new foreground masking or readability issue appears.
- The gradient remains 2% accent at center, 5% at the 55% stop, 12% at the edge. Foreground opacity and prior action approvals are preserved.

## Per-cell confirmation

| Cell | Stable ID | Verdict | Framing / masking finding | Exact SVG SHA256 |
| --- | --- | --- | --- | --- |
| 01 · DAILY BRIEFING | `daily-briefing` | PASS | Larger tint supports the desk scene; cup, saucer, laptop and briefing stay distinct and fully framed. | `cfac332059348f609a6352c6c6a184005cfa546d511cd21a4ba2c890d808cdcf` |
| 02 · MESSAGE TRIGGER | `message-trigger` | PASS | Conversation, refined bell button/dome/rim/pedestal and checked task stay readable; no tint shows through opaque props. | `244c7df993bdad803fc3d356b5d44f7c588622b5401e9b2635915633854bc826` |
| 03 · TICKET TO TASK | `ticket-to-task` | PASS | Ticket, aircraft and completed session remain separated and fully framed against the larger blob. | `41a6af93d9dd8053cb097f0e52f6e12be9d7bcb650c18126cf821bedf31ec35e` |
| 04 · SCHEDULED DISPATCH | `agent-dispatch` | PASS | Clock and three worker cards retain clear hierarchy and opaque masking over the larger backdrop. | `43ec192743f1aae1a88eede3ee8477552231cb46582bb3364950b2d4d1043f67` |
| 05 · OVERNIGHT RUN | `overnight-run` | PASS | Sleeping person, supporting forearm, laptop and night panel remain fully visible with clean foreground masking. | `64f27e98f5d9bccbee4460987471a9d71c34e831512cc50204616cb052e8d6f8` |
| 06 · RUN HISTORY | `run-history` | PASS | Both records, their checks and clock remain readable and fully inside the frame. | `642c2ccbefd13cf1ef87c11612b6971728542d2670a1a450c98ec713a011f7e7` |
| 07 · IDEA FACTORY | `idea-factory` | PASS | Bulb, smoke, building, belts and parcel stay fully framed at 115%; only the tint meets the right boundary. | `8945eeae107966de3d1300a4240520022acfb73ee47d12f1fb530b5f7883fd65` |
| 08 · TEAM FROM A BRIEF | `team-from-brief` | PASS | Brief, bench, attached supports and all three agents stay fully framed; tint alone reaches lateral tile boundaries. | `1834f51b1dbc67cc6bbd237a41ec7f37d342100f59c1fdc6cc34be54d83be92e` |
| 09 · PARALLEL BUILD | `parallel-build` | PASS | Enlarged workshop, agents, side conveyor and seated output retain framing; tint alone meets the left boundary. | `5313f8310336a68f4641850aa15a7a7f4f45f4a745220748f9af214111946059` |
| 10 · BUG HUNT | `bug-hunt` | PASS | Lens, mounting, inspection station and agents stay fully visible and distinct; backdrop silhouette remains framed. | `c41b09006ddb2121f07fc5227a34b9d20f310d38a26195d01a68db3ff429b5a9` |
| 11 · TEST BENCH | `test-bench` | PASS | Press, aligned input workpiece, control/agent contact, bench and checked result remain fully framed; tint alone reaches the left boundary. | `105f0a23a293dc74aa3d919bdb854f5cf9727d01e44b85f8223433e92ccf323d` |
| 12 · PATCH REVIEW | `patch-review` | PASS | Checked bubble, seated diff, table supports and both agents remain fully visible; tint alone meets lateral boundaries. | `a9b4f8c6b1420c412317e413678a3d308a82a88d052caef16a0af810784b0c56` |
| 13 · MERGE TOGETHER | `merge-together` | PASS | Both seated inputs, output module, conveyor/supports and agents remain fully framed; tint alone reaches the left/bottom boundaries. | `65780326a359a406a57d0b50e458457119cb24a9a8ce976b524cd6f259077f7e` |
| 14 · RELEASE CREW | `release-crew` | PASS | Preserved rocket/fins, platform/supports and both agents remain fully visible; tint alone meets lateral boundaries. | `81f43536c9d0f0c51d66dab61c8a0a14a0941404bac1e2beda11c90e9d6778ca` |

## Sign-off scope

All 14 exact v9 hashes above are approved. The remaining 20 catalog hashes are identical to v8 and retain their recorded prior approvals. The resolved bell construction, Test Bench platen/workpiece alignment, Factory supports/masking and rocket preservation remain resolved because those source elements are unchanged.

Captured exact sources: `reviewer-detail/svg/`. Independent raster measurements: `reviewer-detail/framing-checks.json`. No app/source, skill, commit or approval JSON edits were made. The new UI backdrop switch is outside this artwork-only review; future Workflows, Planning and Delivery drawings require separate review.
