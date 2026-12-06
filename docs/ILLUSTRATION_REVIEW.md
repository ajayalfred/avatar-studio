# Illustration catalog review

All nine current Agent Factory illustrations pass the designated independent [static v9 review](illustration-reviews/factory-production-v9.md), session `77290926293501`. The complete 41-scene catalog is bound by nine current Factory verdicts and 32 exact approved carries. No required localized redraw remains. The exact canonical report is 18171 bytes, SHA256 `8c2c9df070b6fd2cc532631fb447683be417f24c3fded49eeac1fc047c82012e`. Held v7/v8 observations are historical, not earlier final approvals.

Factory buildings have taller walls, flat roofs and larger doorways. Paper inputs and every completed output retain full size. Shared side belts support the work; emerged objects retain correct foreground occlusion. Each building has two opposed roof pistons, a six-tooth gear, wall-aligned dots and two simple, separated smoke bubbles. The bubbles expand visibly and disappear before resetting. Factory backdrops reserve an extra 8% margin, and animated wrappers center the 115% SVG so screen framing matches the static exports.

Idea Factory keeps its idea-to-parcel concept with shared side belts; its bulb now stays seated at full size and follows the drawn belt slope instead of the old upward diagonal. Release Crew uses two articulated robotic arms to assemble body, nose and fins on a low circular launch pad without table legs. Its engine flame appears only for takeoff; the entire rocket leaves the canvas before the next parts arrive. The [owner motion verification](illustration-reviews/factory-production-motion-v8.md) covers the continuing loops and lifecycle separately from the independent static verdict.

Both illustration tabs default to 240px, retaining the shared size choices, three columns, 224px column gaps and controls. New Scenes Animated contains nine current Factory and six Automation animations. The other 26 current squares stay empty there. Six older Factory studies remain compatible React imports with their previous behavior.

## Evidence and integration

- Independent artwork review: 54 exact canonical pixel hashes, 184 fresh opacity probes, 18 foreground and 54 backdrop edge checks, 48 bubble-gap checks (at least three clear pixel rows at 160px), ten SVG validators and two isolated flame edge checks pass. Every cell and the flame study were inspected at 160/240/720px in both themes.
- Owner verification: 31 focused tests, 134 static overlaps, 41 canonical validators, 30 exact reduced-motion stills, 150 moving/rest overlaps, 80 foreground exit regressions and 60 zero-jump boundary comparisons pass. The Studio production build passes.
- The real 0.4.0 archive passes 94 canonical comparisons for 47 current/compatible components, TypeScript/SSR, lazy bundle checks and all 21 motion lifecycles. All 132 Automation and 102 legacy Factory frames retain exact previous hashes.
- [Use the illustrations in another React app](INSTALL_ILLUSTRATIONS.md) documents public components, `animated={false | true}`, a portable vendored archive and source-commit provenance. No Studio stylesheet is required.

`approved.json.scenes` binds all 41 current SVG hashes; `legacy_scenes` retains the six replaced drawings. Current owner motion source/frame hashes are in `motion_verifications`; historical independent `motion_studies` remain unchanged. Frozen evidence is under `outputs/new-scenes/factory-production-v9/` and `factory-production-motion-v7/`. No browser checks were run.

## Current static scenes

| Illustration | Stable ID | Review |
| --- | --- | --- |
| 01 · DAILY BRIEFING | `daily-briefing` | Exact-hash carry PASS |
| 02 · MESSAGE TRIGGER | `message-trigger` | Exact-hash carry PASS |
| 03 · TICKET TO TASK | `ticket-to-task` | Exact-hash carry PASS |
| 04 · SCHEDULED DISPATCH | `agent-dispatch` | Exact-hash carry PASS |
| 05 · OVERNIGHT RUN | `overnight-run` | Exact-hash carry PASS |
| 06 · RUN HISTORY | `run-history` | Exact-hash carry PASS |
| 07 · IDEA FACTORY | `idea-factory` | Current Factory PASS |
| 08 · RELEASE CREW | `release-crew` | Current Factory PASS |
| 09 · BRIEF TO FEATURE | `brief-to-feature` | Current Factory PASS |
| 10 · BUGS TO FIX | `bugs-to-fix` | Current Factory PASS |
| 11 · DATA TO REPORT | `data-to-report` | Current Factory PASS |
| 12 · WIREFRAME TO INTERFACE | `wireframe-to-interface` | Current Factory PASS |
| 13 · CODE TO TESTED BUILD | `code-to-build` | Current Factory PASS |
| 14 · DOCUMENTS TO ANSWER | `documents-to-answer` | Current Factory PASS |
| 15 · CONTRIBUTIONS TO RELEASE | `contributions-to-release` | Current Factory PASS |
| 16 · PAUSED WORKFLOW | `paused-workflow` | Exact-hash carry PASS |
| 17 · WORKFLOW DECISION | `workflow-decision` | Exact-hash carry PASS |
| 18 · TEAM PLANNING | `team-planning` | Exact-hash carry PASS |
| 19 · PRODUCT ROADMAP | `product-roadmap` | Exact-hash carry PASS |
| 20 · GOAL COMPASS | `goal-compass` | Exact-hash carry PASS |
| 21 · SCOPE LENS | `scope-lens` | Exact-hash carry PASS |
| 22 · TIME BLOCKS | `time-blocks` | Exact-hash carry PASS |
| 23 · PRIORITY BALANCE | `priority-balance` | Exact-hash carry PASS |
| 24 · PLAN SHELTER | `plan-shelter` | Exact-hash carry PASS |
| 25 · ROOM TO GROW | `room-to-grow` | Exact-hash carry PASS |
| 26 · SUCCESSFUL LAUNCH | `successful-launch` | Exact-hash carry PASS |
| 27 · MILESTONE REACHED | `milestone-reached` | Exact-hash carry PASS |
| 28 · FINISH LINE | `finish-line` | Exact-hash carry PASS |
| 29 · READY HANDOFF | `ready-handoff` | Exact-hash carry PASS |
| 30 · RELEASE WINDOW | `release-window` | Exact-hash carry PASS |
| 31 · SIGNED AND SENT | `signed-sent` | Exact-hash carry PASS |
| 32 · SOFT LANDING | `soft-landing` | Exact-hash carry PASS |
| 33 · LIVE BEACON | `live-beacon` | Exact-hash carry PASS |
| 34 · DOCUMENT LIBRARY | `document-library` | Exact-hash carry PASS |
| 35 · DOCUMENT SEARCH | `document-search` | Exact-hash carry PASS |
| 36 · OPEN NOTEBOOK | `open-notebook` | Exact-hash carry PASS |
| 37 · VERSION HISTORY | `version-history` | Exact-hash carry PASS |
| 38 · EMPTY INBOX | `empty-inbox` | Exact-hash carry PASS |
| 39 · TEAM CONVERSATION | `team-conversation` | Exact-hash carry PASS |
| 40 · NOTIFICATION BELL | `notification-bell` | Exact-hash carry PASS |
| 41 · OUTGOING MAIL | `outgoing-mail` | Exact-hash carry PASS |

Prior exact reviews remain in `docs/illustration-reviews/`. Run `node scripts/check-ink-review.mjs` after canonical export; use `--motion` with each frozen motion-source directory to verify the recorded source/frame evidence.

## Pixel Omni cast and scenes — user-authorized delivery

The 25 pixel counterparts (75 detail variants) and 21 object-only action scenes
have owner checks and frozen evidence. On 2026-12-05 the user explicitly
authorized commit, push and deployment after being shown the current preview
and asked for a one-batch exception for the offline designated reviewer.
See [the source-bound record](illustration-reviews/pixel-scenes-v7.md).
No independent approval is claimed; the existing 41-scene ink approval record
is unchanged. The exception applies only to this pixel batch.

Wrangling was subsequently refined at the user’s explicit request into bracketed
tile gathering. See [the v8 follow-up record](illustration-reviews/pixel-wrangling-v8.md)
for the new source binding and exact carry checks for every other scene.

Searching and Tinkering were subsequently simplified at the user’s request.
See [the v9 follow-up record](illustration-reviews/pixel-searching-tinkering-v9.md)
for frozen sources, owner verification and exact carries for every other scene.

The user then requested ⚙️ and 🔎 as the cog and magnifier references.
See [the v10 follow-up record](illustration-reviews/pixel-emoji-scenes-v10.md)
for the native-grid gear profile, open-center probes and scoped timing change.

The user requested avatar-themed Searching/Tinkering colors and lighter
object-to-avatar returns. See [the v11 record](illustration-reviews/pixel-themed-returns-v11.md)
for source bindings, palette checks and return-transition comparisons.


## Pixel Omni silhouette v5 — independent approval

All 25 named pixel avatars at all three details pass the designated reviewer's
[final independent review](illustration-reviews/pixel-silhouettes-v5.md).
The final packet includes the OG-logo-inspired Otto body with its raised face,
15 other refined silhouettes, and nine exact protected keepers. All 24 other
faces and all 25 palettes are unchanged. The initial coarse-rim finding and
coarse-shape convergence were corrected and re-reviewed.

The exact report SHA256 is `8e2bd8944e9f387f2462af1dfeda07597e8f4a7e0fbb529ae61b52712194d256`.
`approved.json.pixel_casts` binds the current cast source, generator, manifest
and all 75 canonical SVG hashes. Existing ink-scene approvals are unchanged.
The [owner implementation record](illustration-reviews/pixel-silhouettes-v5-owner.md)
covers the 64px default, preservation checks, tests and build separately.

All sixteen refined portraits are distinct within the revised set at every
detail; the coarsest 8-detail still has some similarities to protected keepers.
Independent blinking remains on its existing 2.5-second cadence. Browser checks
remain disabled; the independent verdict covers frozen renders/source, while
runtime tests and the production build are owner verification.
