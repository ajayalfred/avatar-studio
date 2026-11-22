# Motion language: Hairline × Omnitar scene library (v1)

This is the source of truth for timing and feel across the library. The code is in
`packages/scenes/src/hairline/motion.ts`, exported from `hairline/index.ts`; import from `'../hairline'`.
It was mined from the six passed scenes (Seesaw, Trampoline, Garden, Elevator, AutoCarousel, CanvasMural),
the in-progress scenes (read-only), and every Animation Director round, which is the taste record.

**Units.** Time is in ms. Distances are in **viewBox px** (400 × 280 viewBox, shown about 250px wide, so
1 viewBox px ≈ 0.6 screen px). Scales are factors and angles are degrees clockwise on screen. World units
are deliberately not used: the camera scale S runs from 1.66 to 3.6, so the same world gravity is up to
2.2× different on screen. That is why the passed scenes' "136–372 units/s²" spread hid an even bigger
on-screen spread (300–1157 px/s²).

**Principles (Pixar × SaaS restraint).** One clock: every value is a pure function of loop time. One idea
and one focal motion per beat, with the cause shown before its effect. Every contact has weight:
anticipation, then squash, then settle. Secondary parts overlap and trail. Motion below the readability
floor is noise. Calm loops never nag: holds are designed, and stillness is allowed.

---

## 1. Spec

### Easing family

| Token | Value | Use for | Rationale |
|---|---|---|---|
| `EASE_LIFT` | cubic-bezier(.32,.72,0,1), `BEAT_MS` 700 | Discrete beats: arrivals, lifts, lean-ins, crouch sinks, wipes, the impact squash | Brief and Hairline rule 08. FlowRelay R1 moved every discrete key onto it to fix "Polish: mixed easing". |
| `EASE_GLIDE` | easeInOut | Continuous glides only (rides, walks, rail slides) and oscillation keys between squash extremes | FlowRelay ruling: "easeInOut only on the two glides". |
| `EASE_FALL` | easeIn | Falls only: drops into a contact, or an exit that fades mid-move (falling out of the scene) | Gravity accelerates. Mural's drop-in and Garden's walk-off already use it. |
| `EASE_RISE` | easeOut | The rising half of a ballistic move (the mirror of a fall). Prefer `hopLift` for whole hops | FlowRelay R2 accepted "rises stay easeOut". |
| `EASE_SETTLE` / `settleEase(os)` | Back-out curve; fast start, 6% past the mark at 62%, zero speed at 1 | Arrive-and-settle in one beat (a tile seating, a car stopping, a hand landing) | The house overshoot is 6%: CanvasBlocks' protected spring is 6%, and Elevator's car runs 5–7.5% of its travel. One lobe only; a second wobble reads as jelly. |

Outside the family, two kinds of curve are allowed. Linear is fine for mechanical constant speed: a
turning dial, dash flow, or the drift part of a walk. Physics-derived curves are fine when they come from
gravity or springs, like Trampoline's track and Seesaw's slams and rebounds. Never mix framer eases
ad hoc for discrete beats.

### Gravity and hops

| Token | Value | Rationale |
|---|---|---|
| `GRAVITY_PX` | **520 px/s²** | See §2. |
| `hopAir(h)` | √(8h / G) in ms: 4px 248 · 6px 304 · 8px 351 · 10px 392 · 14px 464 · 17px 511 · 26px 632 · 45px 832 | A quarter-body hop (about 10px on a 44px avatar) gets about 390ms, roughly 9–10 frames at 24fps. That's the classic cartoon hang time. |
| `hopHeight(airMs)` | The inverse. Use it to keep an air time and solve for the height | For conformance checks. |
| `hopLift(u, h)` | 4h·u(1−u) | The parabola gravity draws: rise is easeOut, fall is easeIn. |
| `gravityWorld(S)` | G / (S·√(1−k²)): S 1.66 → 362, 2.0 → 300, 2.2 → 273, 2.65 → 227, 2.8 → 214, 3.5 → 172 world units/s² | For flights computed in world space. |
| `hopKeys(h)` / `hopPose(t, h)` | Crouch 200ms (140ms sink with EASE_LIFT, then a 60ms push) → stretch at take-off → round at the apex → fall stretch at contact → squash at +60 → rebound at +180 → rest at +300 | Crouch median of the passed scenes is about 150ms (Mural toss 280 is the longest accepted). The 300ms settle matches Elevator. These keys are Carousel's protected crouch → stretch → squash → settle pattern. |
| `feetTransform(fx, fy, {dx, lift, lean, sy})` | An SVG `transform` attribute that pivots on the feet, with volume kept | Brief lesson: pivot at the feet with an SVG attribute, not CSS `transform-origin`. |

**Exceptions.** One gravity applies within each scene first, and across the library second. Two cases are
exempt from `GRAVITY_PX`:
- **play()-locked arcs.** Example: an arc built under `play('jump-spin')`, which is airborne from 24% to
  76% of its fixed 1200ms. Match the package timing instead.
- **Reviewer-protected physics cores** whose retime would exceed ±80ms. These are listed per scene in §4.

### Squash and stretch

scaleY is applied about the feet, and **scaleX = `volumeX(sy)` = 1/√sy** (volume kept, since depth scales
with x).

| Preset | sy | Range | Rationale |
|---|---|---|---|
| `SQUASH.anticipation` | 0.86 | 0.84–0.88 | Passed median: Seesaw kick 0.84, Carousel 0.85, Sol 0.86, Mural 0.87, Elevator 0.88. |
| `SQUASH.soft` | 0.94 | 0.92–0.95 | Test push, perk, step-off: Clover 0.94, Elevator pre-trip 0.94, Seesaw test 0.92. |
| `SQUASH.stretch` | 1.08 | 1.06–1.12 | Carousel, Mural, Sol and FlowRelay are all 1.08. Seesaw's catapult reaches the 1.12 cap. |
| `SQUASH.fall` | 1.04 | 1.03–1.07 | The last frames before contact: Carousel 1.04, Elevator 1.03. |
| `landSquash(h)` | 1 − clamp(0.036·√h, 0.08, 0.20) | 0.92 (5px) → 0.86 (14px) → 0.80 (≥ 31px) | Squash scales with impact speed (∝ √h). It fits Carousel 0.84 at 17px, Sol 0.86 at 14px, Elevator 0.90 at 10px and Seesaw 0.80 at 51px. |
| `SQUASH.catch` | 0.92 | 0.90–0.94 | Absorbing a load: Reading's book catch (+0.08), Seesaw's Pip pressed into his seat. |
| Rebound (`impactKeys`) | 1 + ¼ of the squash | | Carousel 0.84 → 1.04, Sol 0.86 → 1.04, FlowRelay 0.90 → 1.03. |
| Limits `SQUASH.min` / `SQUASH.max` | 0.80 / 1.12 | | Beyond these the avatar loses its shape. |

Any squash you add must be at least 6% deep or it is invisible at tile size. Elevator R1: "≤ 5% rider
squash ... under 1.6px at 250px".

### The one highlight

| Token | Value | Rationale |
|---|---|---|
| `HI_FADE_MS` | 160ms each way, inside the owner's window | Garden and Mural use 165ms (0.015 × 11s) and both passed. `windowAt`'s default (0.02 of the loop) is 160–240ms. |
| `HI_SNAP_MS` | 40ms when the hand-off lands on an impact | Seesaw's seat → fulcrum hand-off at the landing: "handoffs never overlap ... no pops". |
| `highlightChain(t, windows, loop, fade)` | Each owner fades inside its own window. Back-to-back windows give a dark dip of 2 × fade, and two owners are never lit together. | Rule 04. Garden's 330ms dip was ruled "by design". |

Accepted edge cases:
- A ≤ 50ms overlap at ≤ 0.25 intensity in one place is a crossfade (FlowRelay R2).
- Hard cuts are avoided. Trampoline's is a protected exception.
- Bridging gaps to keep something lit is rejected as bright-as-decoration (Seesaw R2: "don't lengthen the
  pulse").

### Holds (`HOLD`, minimums in ms)

| Token | Value | Rationale |
|---|---|---|
| `causeLead` | 180 | The cause is fully shown before its effect starts. Carousel: lamp fully lit 180ms before the crouch. |
| `breath` | 300 | Stillness before a release. Factory: "a real 300ms breath" before the ding. |
| `read` | 400 | A look or reaction lands. Garden: Sol's 200ms look became 400ms. |
| `payoff` | 800 (aim for 1200–1900) | The resolved frame. Reading's 0.55s was flagged ("0.7–0.8 would breathe"). Mural 1.86s, Factory 1.7s and Planning 1.4s passed. |
| `seamRest` | 600 when the seam sits in a matched rest | Elevator's 740ms is protected; Mural has 1.5s and Seesaw 1.7s. When an exit plus an entry hides the seam, ≥ 200ms of empty frame is enough (FlowRelay 200ms, Garden about 350–450ms). Continuously periodic scenes are exempt (Carousel). |
| `STILL_MAX_MS` | 2500, and ≤ 25% of the loop | Seesaw R1's 2.8s (34%) was dead air. R2's 1.7s (21%) was accepted: "keeps the tile from nagging". CanvasBlocks' 2.5s (24%) was accepted. |

### Stagger

| Token | Value | Rationale |
|---|---|---|
| `STAGGER_MS` | 50 per step (brief range 30–60) | Garden sprouts 50, FlowRelay 50, Elevator floors 50, Mural and Reading 45. |
| `STAGGER_STEP_WORLD` | 14 world units = 1 step | Trampoline and CanvasBlocks both use 50ms per 14 units. |
| `staggerMs(d, step)` | (|d| / step) × 50 | Rule 02 (`delay = |i − a| × step`). |

The queue test (rule 02): the whole spread must finish before the first item lands, or it reads as a
queue. Long flights may widen the step: Trampoline's 145/280ms was accepted because 30–60ms reads as
unison over 0.5–0.8s flights. Faces and reactions also stagger by distance.

### Lean (`LEAN`, degrees about the feet)

| Token | Value | Rationale |
|---|---|---|
| `air` | 4 | Carousel 4°, FlowBranch aha 4°, Seesaw flights 3°. |
| `travel` | 5 | Clover's walk. |
| `look` | 6 | Sol toward the beds. |
| `brake` | 2 | Past upright on arrival, against the travel lean (Clover +2°). This is follow-through. |
| `max` / `capLean` | 10 | FlowRelay R2: "cap the lean at 10° during actions"; faces must stay clear. Mural's 9° toss is within it. |

### Ground shadow

`AVATAR_SHADOW` is 0.25. `avatarShadow(lift, lean)` makes the shadow gone by 3px of lift and dims it to 60%
past a 2.5° lean. Today scenes use a 2px lift (Mural), a 4px lift (Garden) or an 80ms time window (Seesaw,
Carousel); the 60% lean dimming is Mural's accepted rule. Turn the shadow off entirely where a surface
gives the contact cue (Trampoline's mat).

### Seam-safe cycles and idle breathing

- `seamPeriod(loop, target)` and `loopWave(t, loop, period, phase)`: any cycle (spin, dash flow, bob,
  breath) is snapped to a period that **divides the loop**. Carousel's one turn per loop and
  InboxCaughtUp's 4s breath × 3 per 12s are the model.
- `BREATH` and `breathe(t, loop, {weight, phase})`: sy +3% and sx +1.35% at the top of the inhale, on a
  period of about 4s snapped to the loop. InboxCaughtUp used 3.2% over 4s and Cuckoo 2% over 2.2s. Below
  2% it is invisible at tile size ("half a pixel ... may read as static"); above 4% it reads as bobbing.
- Breathing only goes on avatars that are still for more than 1s:
  - Weight ramps in over ≥ 300ms, starting ≥ 300ms after the last settle.
  - It must be back to 0 at least 200ms before the next anticipation key.
  - Offset the phase between avatars.
  - **Never** where a reviewer ruled the stillness designed.

### Readability floor

`READABLE_PX` = 2.5 viewBox px, about 1.5px on a 250px tile. Elevator R1: a 0.8 dip and ≤ 5% squash were
"under 1.6px at 250px". Mural R1: a 0.8-unit nudge (about 1.5px) was too small, and the 5.7px overshoot
read well. Don't add motion below the floor.

### Expressions (carried from the briefs)

Faces are driven by clock-keyed `expression` props, so they show in frozen frames. Where acting matters,
default to `neutral` between beats, not `auto`. Faces lead bodies, and reactions stagger by distance.

---

## 2. Why 520 px/s²

| Scene | Effective screen gravity | Weight score | Notes |
|---|---|---|---|
| Seesaw | 300 | 9.0 | Catapult flights; one shared gravity is protected. |
| Elevator | 349 | 8.5 | Hop lerped between levels. |
| CanvasMural | 370 toss / 455 cheer | 8.5 | Two gravities in one scene. |
| **Trampoline** | **520** | **9.0, both rounds, "excellent"** | The physics showcase, built entirely on one gravity. Protected. |
| AutoCarousel | 709 | 8.7 | The reviewer raised it from 377 ("floaty, 0.53s in the air"). |
| Garden (Sol) | 781 / 864 / 1157 | 8.8 | Three hand-keyed gravities in one scene. |

520 px/s² is three things at once:
- The gravity of the scene the Director scored highest for weight and ordered protected.
- Near the median of the passed scenes' screen gravities (about 490).
- The cartoon hang-time convention for a quarter-body hop (about 390ms at 10px).

It sits between Seesaw's floaty catapult and Garden's snappy hops, which suits a calm grid. It is also
38% stronger than the 377 px/s² the Director called floaty.

Rejected alternatives:
- 600 px/s² would retime Trampoline's protected track by 34–57ms per flight.
- Character-relative gravity: avatar sizes cluster at 37–52px (±17%), which is ≤ 9% of air time, inside
  the ±80ms polish tolerance. Same-px motion also reads consistently between neighbouring tiles.

---

## 3. Passed scenes against the spec

### Physics

| Scene | S / avatar | Screen gravity | Main hops: height → air (library air, Δ) | Crouch / stretch / land | Volume |
|---|---|---|---|---|---|
| **Spec** | — | 520 | `hopAir(h)` | 0.86 / 1.08 / `landSquash(h)` | 1/√sy |
| Seesaw | 1.75 / 40 (Mochi 36) | 300 (G 198 world) | 51.5px → 1172 (890, −282); 33px → 943 (716, −227); Mochi 5.5px → 381 (290, −92) | 0.84 (test 0.92) / 1.10–1.12 / 0.80–0.86 | ✓ |
| Trampoline | 2.0 / 50 | **520** ✓ (300 world) | 15.6 / 26 / 45px → 490 / 632 / 833 (Δ 0) | Dip-driven ≤ 0.22 / speed ≤ 1.11 | ✓ |
| Garden | 2.8 / 48·40 | Sol 864 / 781 / 1157 | 14px → 360 (464, +104); 10px → 320 (392, +72); cheer 7px → 220 (328, +108) | Sol 0.86 / 1.08 / 0.86; Clover 0.94 / 1.03 / 0.93 | ≈ (1 + 0.67(1−sy)) |
| Elevator | 1.66 / 37 | 349 (243 world) | 10px → 480 (393, −87) | 0.88 (ride 0.94) / 1.07 / 0.90 | ✓ |
| AutoCarousel | 2.2 / 44 | 709 (372 world) | 17.1px → 440 (514, +74) | 0.85 / 1.08 / 0.84 | ✓ |
| CanvasMural | 3.5 / 52 | 370 toss / 455 cheer | 6px → 360 (304, −56); 11px → 440 (411, −29) | 0.87·0.85 / 1.08 / 0.90, no rebound | ✓ |

### Timing

| Scene | Loop | Easing | Highlight fade | Stagger | Lean | Seam rest | Payoff hold |
|---|---|---|---|---|---|---|---|
| **Spec** | 8–12s | LIFT / GLIDE / FALL / SETTLE | 160 (40 on impact), no overlap | 50 per step | 4 / 5 / 6 / 2, ≤ 10 | ≥ 600 matched (≥ 200 exit+entry) | ≥ 800 (1200–1900) |
| Seesaw | 8.0s | Physics slams and rebounds, smoothstep keys | Fulcrum 40 linear in / 320 out; seat → fulcrum 40/40 **linear** | Mochi +120 reaction; faces 200 apart | 3 air, Mochi 4 ✓ | About 1.7s designed stillness | Rally; settles about 0.6s |
| Trampoline | 11.2s | Physics track (parabolas, sine dips, damped settle τ 260ms) | **Hard cut** ×2 per loop | 50 per 14 world ✓ (≈ 145 / 280) | — | Matched rest about 1.06s ✓ | Stuck landing plus rest |
| Garden | 11.0s | framer mix: easeOut crouch / land / lean, EASE_LIFT spring and pour, easeInOut walks, easeIn exit | 165 ✓ (330 dip) | Sprouts 50 ✓; can lags 80 | −5 / +2 / Sol −6 ✓ | About 0.35–0.45s empty (exit+entry) ✓ | 1.85s dwell per bed; Sol look 400 ✓ |
| Elevator | 12.0s | bezier(.45,0,.55,1) travel; easeInOut dip and lobes; easeOut hop crouch and land | Static `hi` platform | Floors +50 ✓ | — | 740 ✓ (protected) | Koda on the deck about 1.3s |
| AutoCarousel | 10.5s | Smoothstep keys; spin is linear plus a sine dwell | Lamp 120 in / 350 out; lit 180 before the crouch ✓ | — (turns ⅓ loop apart) | 4 air ✓ | Periodic (exempt) | About 1.9s between beats |
| CanvasMural | 11.0s | EASE_LIFT toss and wipe; easeInOut glides ✓; easeIn drop ✓; easeOut crouch / seat / bump | 165 ✓ | Nudge 45 per grid step ✓ | 9 toss (≤ 10) ✓ | About 1.5s ✓ | 1.86s ✓ |

### Ground shadow

| Scene | Current handling |
|---|---|
| Seesaw | Riders: 80ms time fade. Mochi: **none** (the shadow rides up a 5.5px hop). |
| Trampoline | Off (the mat is the cue). ✓ |
| Garden | Sol: 4px lift fade. |
| Elevator | **None**: shadows ride up the 10px hops. |
| AutoCarousel | 80ms time fade. |
| CanvasMural | 2px lift fade plus lean dimming. This is the model for `avatarShadow`. |

---

## 4. What conforming would change, per scene

**Safe** means no protected beat is touched, every key moves ≤ 80ms, and the change is at or above the
readability floor. **Risky** means it touches a reviewer-protected beat or ruling, or needs more than 80ms.

### Seesaw

Protected: the rider physics core (one shared gravity, slams, upward-only rebounds, double squash, Pip
pressed into his seat); the focus chain (lit seat → test push → kick → fulcrum lit per launch); Mochi's
late cheer and lean; the seam. Rulings: the 1.7s stillness is designed ("don't add motion"); the unlit
mid-flight gaps are accepted.

| Change | Flag | Note |
|---|---|---|
| Fulcrum glow ramp-in: linear 40ms → eased `HI_SNAP_MS` | **Safe** | Same timing, removes the linear corner. |
| Seat → fulcrum hand-off: linear 40 / 40 → eased (`highlightChain` with `HI_SNAP_MS`) | **Safe** | |
| Mochi's ground shadow → `avatarShadow(lift)` | **Safe** | The shadow currently rides up her hop. |
| Pip's test-bounce reaction: 0.97 squash → stretch-first `[0.64,1],[0.70,1.03],[0.78,0.98],[0.88,1]` | **Safe** | Reviewer residual (inertia direction); sub-pixel. |
| Library gravity | **Risky** | F1 air −282ms cascades the whole rally. Keep the scene gravity as a declared exception. |
| Idle breathing in the rest | **Risky** | Ruled out by the Director. |
| Seat mark back at L5+0.35 | **Out of scope** | −250ms, past the ±80ms cap. |

### Trampoline

Protected: the physics track, the matched-rest seam, the one leader mark handed over on the stuck landing,
and the single spin on the return wave. It already conforms on gravity (exactly 520) and stagger (50 per 14
world units).

| Change | Flag | Note |
|---|---|---|
| Leader-arc hand-off: hard cut → 40ms `HI_SNAP_MS` crossfade | **Risky** | The protected hand-off keeps its moment; only the cut softens. Needs A/B. |
| Breathing in the 1.06s rests | **Not recommended** | The ramps would eat the window, and the rests carry the seam. |

A polisher should expect almost no touches here.

### Garden

Protected: Clover's crouch, spring, lean and brake; the can's lean-back, overshoot and settle; sprouts
rising by distance; the 0.44 still; the wrap frame. Ruling: buds and water are at the legibility floor.

| Change | Flag | Note |
|---|---|---|
| `widthFor` → `volumeX` | **Safe** | ≤ 1.6% width, sub-pixel. |
| Sol's crouch easeOut → `EASE_LIFT` | **Safe** | |
| Sol's shadow 4px → `avatarShadow` (3px) | **Safe** | |
| Adopt the `HI_FADE_MS` token (165 → 160) | **Safe** | |
| Breathing on Sol while he holds his look at each stone (about 1.5s) | **Safe, optional** | Weight back to 0 ≥ 200ms before each crouch. |
| Clover's walk-in easeOut → `EASE_LIFT` | **Safe** | Arrival is a discrete beat. Keep the easeIn walk-off, since it's an exit under a fade. |
| Clover's crouch, landing and lean easeOut → `EASE_LIFT` | **Risky** | Protected body mechanics. |
| Sol's hops to library gravity | **Risky** | air2 is +72, but air1 +104 and the cheer +108 exceed the cap and shift the Director-timed bed-3 land, look and cheer. Keeping the air times would shrink the arcs from 14 to 8.4px. |
| Breathing on Clover while she pours | **Not recommended** | The eye belongs on the can. |

### Elevator

Protected: the two-shot rest; the bright platform as the single highlight; the hops stepping away from the
other rider; floor dips caused by the riders; the visible dip and two-lobe settle; the 740ms seam rest; the
layer swap; the hop arcs.

| Change | Flag | Note |
|---|---|---|
| Riders' shadows → `avatarShadow(lift)` | **Safe** | Honest contact; the same fix Garden's review asked for. |
| Car `TRAVEL` bezier(.45,0,.55,1) → `EASE_GLIDE` | **Safe** | Imperceptible; family consistency. |
| Breathing on Penny during her wait on floor 3 (about 2.98–8.95s) | **Safe, optional** | Off ≥ 200ms before her 8.95s crouch. Not in the 740ms seam rest. |
| Library gravity (FLIGHT 480 → 393, −87) | **Risky** | Protected hop arcs. At most a −80ms nudge (≈ 503 px/s²), and only with A/B. |
| Hop crouch and land easeOut → `EASE_LIFT` | **Risky** | Inside the protected hop. |
| Brisk car departure (residual) | **Out of scope** | Cascading retime. |

### AutoCarousel

Protected: the lamp-then-crouch lead; the hop and squash keys; the curious → happy → neutral faces; the
one-turn periodic clock; the stop-225 / lamp-225 r96 layout. Squash already matches the presets
(`landSquash(17)` = 0.85), the 4° air lean matches `LEAN.air`, and the periodic seam is exempt from
`seamRest`.

| Change | Flag | Note |
|---|---|---|
| Breathing on the riders while they ride passively (about 70% of the loop) | **Safe, optional** | Phase i/3 per rider. Weight 0 from τ −1.3s (before the curious lead-in) through the settle. |
| Library gravity (AIR 440 → 514, +74) | **Risky** | It reverses the Director's explicit "floaty" weight fix and touches protected keys. Keep as a declared exception or re-review jointly. |
| Lamp fades (120 / 350) → `HI_FADE_MS` | **Risky** | Protected lamp lead. |
| The tick tangent (residual) | **Out of scope** | Layout. |

### CanvasMural

Protected: the bright stroke moving tile → tile → lit board; the long payoff hold with both avatars happy;
the 8300 reduced-motion still; the wrap. The nudge stagger is already 45ms (in range), and the 9° toss
lean is within the cap.

| Change | Flag | Note |
|---|---|---|
| Hops to library gravity: toss 360 → 304 (−56), cheer 440 → 411 (−29) | **Safe** | Keep the take-off times so the push still lands on the tile's launch; landings come earlier. |
| Landing 0.90 → 1 with no lobe → `impactKeys(landSquash)` | **Safe** | Adds a 1.02–1.03 rebound (follow-through). |
| Crouch, seat and bump easeOut → `EASE_LIFT` | **Safe** | |
| Adopt `HI_FADE_MS` and `avatarShadow` | **Safe** | Same output. |
| Breathing on the avatars during the 1.5s seam rest | **Safe, optional** | Never in the payoff hold's 1s stillness, which is part of the protected hold. |

---

## 5. Patterns harvested from the in-progress scenes (read-only)

Reading, Planning, FlowRelay, FlowBranch, InboxDelivery, CanvasBlocks and Factory are still being edited.
Nothing here asks anyone to edit them; these notes are for their polish passes.

- **FlowRelay.** Its 620·√(px/10) hops (208 px/s²) are locked to `play('jump-spin')`, so they're a
  play()-locked exception. Its reviewer set the 10° lean cap, the easing-family ruling, and appearing or
  disappearing by scale instead of opacity.
- **CanvasBlocks.** Tiles fall under 597 px/s² (+15% vs library, within tolerance). It has the 6% spring
  (a protected settle) and the 50 per 14 world-unit stagger.
- **Reading.** Its gather / stretch / land / catch pulses match the presets (catch +0.08). The 45ms
  stagger is protected, and its 0.55s payoff is the reason for the `HOLD.payoff` minimum.
- **Factory.** The 300ms held breath before the ding is the reason for `HOLD.breath`. A spinning
  flywheel may keep spinning through a hold ("can't stop dead").
- **Planning.** `useCues` (ordered, seam-safe cue firing) and `useBetween` (clock-keyed booleans) are
  candidates to promote into hairline/ later. The faces-lead-bodies stagger fits the expression rules.
- **InboxDelivery.** Expressions hold 1.0–1.5s each, and the plane cascade staggers 800ms (a sequence,
  not a distance stagger).
