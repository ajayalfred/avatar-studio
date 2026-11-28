# Automation candidates v1 — retained drawings

**Six retained candidates: 4 PASS, 2 REDRAW.** Daily Briefing needs a clearer cup support; Agent Dispatch needs a connected baton grip. Both require localized corrections, preserving their editorial concepts.

Final scope follows the user's selection: original cells **01, 02, 03, 04, 06, 08**, now numbered **01–06**. Deleted `scoped-toolkit` and `shared-routine` are excluded from the verdicts and redraw requirements.

Reviewed the six retained drawings in **both themes at 160px, 240px, 320px, and 720px**. The added 240px evidence is in [reviewer-detail/retained-light-240-sheet.png](../../outputs/new-scenes/automation-candidates-v1/reviewer-detail/retained-light-240-sheet.png) and [reviewer-detail/retained-dark-240-sheet.png](../../outputs/new-scenes/automation-candidates-v1/reviewer-detail/retained-dark-240-sheet.png), with individual PNGs and a hash-linked render manifest alongside them. Existing 160px/320px sheets and 720px individuals supplied the other evidence.

Snapshot: [manifest.json](../../outputs/new-scenes/automation-candidates-v1/manifest.json), created `2026-11-28T05:12:35.028Z`. All six retained exported SVGs matched its hashes when read and rendered. Coordinates below refer to the individual **400 × 400 SVG viewBox**, starting at the top-left.

## 01 · Daily Briefing — REDRAW

The sunrise, unattended laptop, generous checked briefing, and coffee form a clear scheduled-morning-work concept. They remain recognizable at 160px. The page and cup correctly hide covered rear contours.

**Must fix:** The cup at `(286–317, 219–263)` ends directly against the upright display's lower bezel/hinge near `(300, 260)`. Its base merges with that edge, leaving its resting surface ambiguous; it appears perched on or attached to the display corner.

**Redraw:** Move the cup beside the laptop onto a readable tabletop footprint, or provide enough visible horizontal laptop base beneath it to establish support. Separate its foot from the upright screen edge. Preserve the handle/body overlap, and hide any desk or computer contours covered by the relocated cup.

**Acceptance:** At 160px and 240px in both themes, the viewer can identify what horizontal surface supports the cup. The sunrise/report composition can stay.

SHA256: `261ddaed2265e4fa13cd8cf29e822bdf2e7bb23dbe7a1a517f828512b4608bfc`

## 02 · Message Trigger — PASS

The conversation bubble, connected bell, and checked task card communicate a message initiating work. Their sizes and spacing remain readable at 160px. The bell hides the incoming cord where it crosses its opaque body; the foreground task card stays clean. The floating arrangement is a coherent editorial sequence.

This fits the documented integration-trigger concept. The bell works as an alert metaphor; the feature notes establish polling, so accompanying copy should retain that distinction rather than promise an incoming webhook or instantaneous execution.

**Required redraw:** None.

SHA256: `c71452a9317bddf0258eb21b463b4a4a7c162368c9dab0c493f691cbbe8ac323`

## 03 · Ticket to Task — PASS

The notched issue sheet, folded aircraft, and completed session window communicate an incoming ticket becoming agent work. The oversized aircraft is a valid transformation metaphor, with understandable folds. It correctly conceals the ticket/session geometry behind it, including the central overlap near `(205, 227)`. All three subjects remain distinct at 160px in both themes.

The concept fits the researched issue-source triggers without requiring brand logos or a literal product screen.

**Required redraw:** None.

SHA256: `fe6190c39f43f5ac298be7c7b764ebb8fa16bd00714e435f74ac44ffb1715401`

## 04 · Agent Dispatch — REDRAW

The conductor and three routed worker windows make a strong manager-to-worker dispatch metaphor. The figure has coherent neck, shoulder, sleeve, and wrist connections, and the windows remain separate at 160px. Rear routes are masked by the figure and cards.

**Must fix:** The baton starts near `(205, 179)` outside the open V between the raised fingers, leaving a visible gap instead of a grip. The enlarged dark render confirms that its shaft touches neither enclosing finger. The small issue is a physical contact failure, not a reason to replace the conductor concept.

**Redraw:** Close a simplified thumb/index pinch around the baton near `(205, 180)`, and extend its lower end into that grip. Paint the shaft behind the opaque hand so a short held section disappears beneath the fingers. Preserve the connected wrist and worker-window arrangement.

**Acceptance:** The baton is visibly held at 160px and 240px in both themes, with no floating shaft end and no extra finger or disconnected wrist.

SHA256: `a4cb8cf6cb1e3464c5e655389025153468eb4904f11143d3a86eea26e9056b5e`

## 05 · Overnight Run — PASS

Original cell **06**. The sleeping face visibly rests on the bent forearm, the sleeve/arm relationship is understandable, and the nearby checked laptop conveys completed unattended work. Moon, rest posture, and computer remain legible at 160px. The head/forearm and laptop/base overlaps conceal covered geometry correctly.

The nighttime setting distinguishes it from Daily Briefing while staying grounded in scheduled and unattended execution. No added clock or exact UI detail is needed.

**Required redraw:** None.

SHA256: `96339ca98f28e8fd3eb28e3a67a52d28ffe107c051e6efeddbe9a455ba5ef136`

## 06 · Run History — PASS

Original cell **08**. Successive fanned record cards, top binding loops, a small support, and the foreground clock communicate retained past work. The latest card stays dominant at 160px, with the earlier pages clearly separate behind it. Its opaque face hides the earlier records and stand; the clock hides the geometry behind its body.

**Optional polish:** Expose one complete check or short date-like mark on an earlier card, around `(150–170, 135–160)`, to strengthen “earlier completed runs.” The current stack-plus-clock metaphor already passes.

**Required redraw:** None.

SHA256: `ec3f50c793feb3630a7312b1c3750c2a9f6ecbfb361e7f36e4df6747855fb14e`

## Verification and next review

- All six retained SVGs pass the project's palette/reference validator. Accents remain fill-only; contours and checks use ink.
- **12 foreground probes passed for the retained six**, one per scene in each theme, with injected rear marks and removed-silhouette controls. A second accent hue was also rendered and inspected. These checks support masking; they cannot establish a cup's support or a hand's grip.
- At the initial manifest comparison, all **24 non-Automation SVG hashes matched the previously approved v3 hashes**. Their existing approvals carry forward; those drawings were not visually re-reviewed here.
- Only this report and inspection evidence under `reviewer-detail/` were written. App/source files, commits, and approval JSON were not edited. No browser, download, or installation was used.
- Return new hashes and light/dark 160px/240px images for **Daily Briefing and Agent Dispatch** after the two corrections. The other four retained drawings pass at the quoted hashes. Deletion and display-number changes do not change those geometry verdicts.
