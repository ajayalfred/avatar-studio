---
name: animate-ink-scenes
description: "Animate this project's ink illustrations using existing geometry, quick parallel entrances, and repeating action/reaction sequences. Use for New Scenes Animated loops, timing, and motion verification."
---

# Animate Ink Scenes

Use alongside the project-local [drawing skill](../themed-ink-scenes/SKILL.md). Preserve the latest canonical illustration and the user's current visual constraints.

## Current motion contract

- Make every settled scene repeat a clear **action → reaction → result → ready again** sequence. Animate meaningful existing text, connections, props, checks and worker states. Ambient motion supports the story instead of being its only activity.
- **Do not add any transfer line, route, marker, glyph, cursor, particle or other visual element to the animation. Use the illustration's existing geometry.** If new artwork is necessary, request a targeted update from Main Illustrator session `276059084576399`, wait for its explicit completed/READY response, then consume that illustration and reanimate the whole scene. Do not invent the addition in the motion replica while waiting.
- Existing connection paths may carry moving dashes or progressive strokes to communicate one-way transmission, followed by a visible reaction at the destination. Where no connector exists, sequence the existing source/processing/result details instead of adding a connection. Never trace a particle around the whole processing cycle.
- A short return acknowledgment is allowed when the approved illustration supports it. A circular transfer dot requires a sensible, smooth dotted guide contained within the blob, using approved source geometry. Keep all transmission visuals behind opaque foreground objects so they are hidden inside message/card/screen/container surfaces and visible only in gaps. If the source lacks the needed dot/guide, use another existing-art cue or follow the Main Illustrator process above.
- Every accent-colored foreground carrier gets the paper plane's **gentle bounce**. Move whole objects and attached details together, preserve anatomy/supports and owner clipping, reserve overflow, and use independent phases. Include the briefing paper, task card, clock assembly, sleeper shirt, moon and latest history sheet. Keep reduced-motion poses static.
- All clock minute hands share a slow discrete tick: currently **6° every 1.2 seconds**, holding between ticks. No fast sweep or differing clock cadence.
- Entrances build foreground and backdrop on parallel tracks. Daily Briefing settles in 2.6 seconds; other Automation scenes within 2.2 seconds. Local text/check ordering can remain sequential. Do not restart the complete entrance every data cycle. Preserve the user's loved coffee steam and other approved restrained secondary motion.
- Replay is the only per-square button. No Play/Pause toggle and no visible scene notes below it. Preserve 240px default squares, global theme/palette/stroke/layout controls, stable SVGs, independent Replay, accessible labels, and offscreen/hidden/collapsed suspension.
- Carry latest drawing edits into motion replicas. In particular, remove decorative ground/floor strokes while retaining actual supports, object edges and functional action lines.

## Entrances and continuity

Use object-local reveal bounds and one easing pass over absolute `(time-start)/duration`. Overlap silhouette tracks so the main props read early; stage structural seams/headers, semantic content and results afterward. Avoid a global eased progress fed into another eased full-canvas sweep. Keep structures physically joined through both entrance and continuing motion.

Separate mutable code/results from structural paper folds, headers, panel boundaries and saved history, including when they share one compound path. Derive equivalent subpaths from the canonical source; do not erase structural marks during refresh. Target the intended semantic object explicitly rather than a positional selector that can select a different icon.

End the entrance in the exact pose where the continuing loop begins. Hold completion, refresh only current work through a short250–350ms reset window, then write the next result. Avoid clearing all details at the entrance handoff or exact cycle wrap. Verify actual frames and pixel changes on both sides of these boundaries in both themes. Smooth seams support the choreography; they do not replace inspecting whether the action reads well.

## Implementation and verification

Read [the scene map and evidence guide](references/automation-motion.md) for sources, commands and lessons. React owns controls; controllers own live SVG attributes. Use deterministic absolute-time samples, cache queries/measurements, and release RAFs/listeners/observers on unmount/StrictMode.

Inspect the entrance and at least two complete action/reaction cycles in light/dark at 160px and 320px. Verify visible destination reactions, no added geometry, physical overlap/masking, accent bounce, shared tick timing, independent Replay and reduced-motion stills. Use local SVG rasterization; browsers remain disabled unless the user explicitly reauthorizes them.

The user explicitly asks routine fixes to be reviewed and fixed directly, without repeatedly seeking external reviewer guidance. Use concrete local checks and actual raster inspection. Request the designated Illustration Review Agent `77290926293501` when the user asks or a specific unresolved illustration issue warrants it. Distinguish historical independent approval from current owner verification; never claim a queued review is approval.

Record current source/frame evidence and resolved findings in `docs/ILLUSTRATION_REVIEW.md` and `docs/illustration-reviews/approved.json`, preserving static/other owners' entries. Request **all commits and pushes exclusively from Repo Pusher `77290926295025`** after concrete verification. Implementation/review owners never stage or commit. Do not include unapproved static drafts or start a new illustration group without authorization. Use subagents only for the exact scope the user explicitly authorizes.

## Current Factory production edition

All nine current Factory scenes replace the previous Factory selection on New Scenes Animated. Eight factory buildings use `production-motion.js`; Release Crew assembles separate body, nose and fins with two articulated arms on a low circular pad, fires its canonical flame only at takeoff, then flies completely offscreen before new parts assemble. Use the canonical gear, wall-aligned status dots, cloud and piston parts: rotate gears around their hub, keep piston rods attached while heads travel, and change only dot fills while their centers retain the wall bottom-edge angle. Incoming materials and finished outputs move as complete assemblies; an answer and source tab stay together. Never mask an emerged load by the entire factory silhouette. Combine the real wall/door with foreground release at the projected exit plane and check `scripts/check-production-exits.mjs`. Material resets must be hidden behind the wall or beyond the belt clip. No new visible geometry, transfers or particles. Default squares are 240px. Six old Factory studies remain compatibility exports only.

For the current Factory edition, all buildings have flat roofs, taller walls and taller doorways. Incoming documents and every output keep their full canonical size. The source tab and answer travel together. The idea bulb remains full size and follows the actual side belt, with no legacy upward trajectory. Roof pistons are a direct-mounted pair: the short rod extends while the long one retracts by the same distance, with attached heads and fixed lower endpoints. Animate both existing puff objects independently at half-cycle offsets: form, rise/grow, fade completely, reset invisibly. Start their absolute-time cycle during entrance so the loop handoff cannot snap. Quantize motion-owned numeric values to six decimals for cross-runtime hash determinism; preserve canonical drawing path precision.

Center animated SVGs inside their width-100% wrappers using flex alignment, matching static tiles. A left-aligned 115% SVG crops only the right side even when centered review exports pass. Current Factory backdrops use a .8 counterframe (92% Automation effective size) for extra margin. Smoke bubbles are simple separated closed silhouettes, grow from .6 to 1.5, rise independently and fade fully before reset.
