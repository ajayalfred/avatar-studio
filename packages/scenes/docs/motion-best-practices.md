# Refined Motion Reference: Hairline Empty-State Loops

For the **Animation Director** (7-axis rubric, pass ≥ 8.5) and the **Polisher**. Scope: 8–12 s isometric line-art loops, SVG + framer-motion on one clock (`useSceneClock`), 1–3 blob avatars, ~250 px tile, one bright stroke, strokes only, reduced-motion aware.
Citations `[n]` → §7. `[H]` = Hairline house rules in this repo. **(house)** = a value derived for this library from the cited sources, not quoted from them.

**Scale key (250 px tile, 400-unit-wide viewBox):** 1 vb unit ≈ 0.63 CSS px; 1 CSS px ≈ 1.6 units ≈ 0.021° of visual angle [42]. Avatars (40–56 units) render 25–35 px tall. Motion under ~0.5 px reads as shimmer, not travel (house).

---

## 1. Refined motion checklist

**Staging and attention**
- **R1. One idea at a time.** At any instant: ≤ 1 primary + ≤ 1 subordinate secondary in motion; everything else holds or moving-holds (≤ 1 px) [2][19][41].
- **R2. Focal handoffs ≥ 500 ms apart** (≈ 200 ms saccade latency + ≈ 300 ms scene fixation) [40]. The bright stroke rides the focal action; never two bright places; hand off with non-overlapping windows [H].
- **R3. Any 3 s window shows the idea or the designed rest.** Viewers land mid-loop and give a tile a few fixations (house, from [40]).
- **R4. Peripheral motion grabs attention; self-propelled position shifts grab hardest** [27]. Empty states live in the periphery: ambient travel stays slow and small; only the hero beat may travel > 15% of tile width (house).

**Timing**
- **R5. Duration scales with distance, sub-linearly:** `T ≈ 70 ms × √(travel in vb units)`, clamped 150–1200 ms (house; anchors the 700 ms kernel beat at ~100 units; non-linear per [15]). No visible tween < 100 ms except blinks, or it reads as a pop [26].
- **R6. No uniform timing.** ≥ 3 distinct durations per loop, fast:slow phrase contrast ≥ 1:2, never > 2 consecutive moves with identical duration + ease (house, from [1][2]).
- **R7. Holds.** Readable poses ≥ 300 ms [40]; payoff pose 600–1200 ms; rest + moving hold ≥ 40% of the loop (house; "ample time between appearances" [4]).
- **R8. Exits ≈ 0.7–0.8× their entrance** [26][19].
- **R9. Overlap phrases.** Start the next linked action at 50–70% of the previous one; no full stop between linked actions [2].

**Easing and springs**
- **R10. Nothing with mass moves linearly.** Linear only for constant mechanical rates (belt texture, spin) [15][17][20][H].
- **R11. Easing tells the story.** Arrivals decelerate, departures accelerate, on-screen A→B eases both ends asymmetrically, falls accelerate into contact [26][15]. No default symmetric/"easy ease" except periodic idle [4].
- **R12. Springs:** spatial ζ ≥ 0.8 (≤ 1.5% overshoot) by default; ζ 0.65–0.75 (3–7%) for at most one character settle per loop; never ζ < 0.6 (> 9.5%) [10][11][22]. Opacity, colour, and highlight never overshoot (ζ = 1) [10][25].
- **R13. Size overshoot in pixels, not percent.** A visible settle needs a 1–2 px peak; < 0.5 px is wasted or reads as jitter (house). Never use fixed-overshoot eases (`backOut`, `anticipate`) [24]; their overshoot ignores distance.

**Weight and character**
- **R14. Anticipate every self-propelled move > 12 px:** counter-move 10–20% of travel, 120–250 ms [2] (numbers house).
- **R15. Follow-through:** loose or secondary parts lag 40–100 ms and settle with ≤ 1 visible oscillation [2] (numbers house).
- **R16. Arcs and one gravity.** Hops and tosses arc; straight paths only for mechanical parts [1][2]. Airtime ∝ √height (2× height → 1.41× airtime) for every body in the scene (physics).
- **R17. Squash preserves area** (`scaleX × scaleY = 1`), stretches along the path, pivots at the contact point, never changes stroke width (`vector-effect: non-scaling-stroke` or reshape geometry) [2][29][43]. Landing squash 8–12%, anticipation 4–8%.
- **R18. Characters never freeze > 2 s.** Moving hold = breath every 4–5 s (inhale:exhale ≈ 2:3), ~0.5–1 px; blinks 100–150 ms at irregular 2–10 s gaps; avatars de-phased ≥ 15% of a cycle [1][44][45][6].
- **R19. Secondary action stays subordinate:** ≤ ½ the primary's amplitude, placed at the start or end of the primary, never on its key frame [1].

**Hairline, loop, access**
- **R20. No opacity cross-fades of overlapping solids.** Fade through (out fully, then in) or swap behind an occluder; any unavoidable fade ≤ 150 ms at peak velocity [13][12]. Plates stay opaque [H].
- **R21. Seamless seam.** Every channel's value and velocity match across p = 1 → 0. The seam sits inside a ≥ 600 ms rest. No ping-pong replay of a story beat. Every sub-cycle period divides `loopMs` exactly [31][32][33].
- **R22. Reduced motion = designed still** (payoff/rest frame chosen, not defaulted): zero transform motion and nothing derived from `time` [34][36][38][39][H]. Autoplay > 5 s beside other content also needs a pause/stop/hide path [35][29].

---

## 2. Numeric reference tables

### 2.1 Duration by travel (house, 250 px tile)

| Travel (vb units / CSS px) | Typical beat | Duration | Peer anchors |
|---|---|---|---|
| ≤ 6 / ≤ 4 | blink, breath, lid twitch | blink 100–150 ms; breath cycle 4–5 s | [44][45] |
| 6–20 / 4–12 | anticipation dip, nudge | 150–300 ms | M3 short 50–200 [9]; Carbon 150–240 [15] |
| 20–60 / 12–38 | hop, lid lift, card slide | 300–550 ms | M3 medium 250–400 [9]; NN/g 200–300 [26] |
| 60–160 / 38–100 | item travel, partial walk | 550–900 ms (kernel beat 700) | M3 long 450–600 [9]; [H] |
| > 160 / > 100 | cross-tile travel | 900–1200 ms, or a continuous cycle | M3 extra-long 700–1000 "ambient" [9] |
| effects (opacity, highlight) | handoff, fade-through half | 150–250 ms, no overshoot | M3 effects 150/200/300 [10]; Fluent 150–250 [18] |

### 2.2 Easing tokens (cubic-bezier)

| Token (library) | Curve | Use | Peers |
|---|---|---|---|
| `lift` = kernel `EASE_LIFT` | (0.32, 0.72, 0, 1) | discrete beats, arrivals, highlight-bearing moves | M3 emph. decelerate (0.05, 0.7, 0.1, 1) [9]; Atlassian ease-out bold (0, 0.4, 0, 1) [19]; Fluent decelerateMax (0.1, 0.9, 0.2, 1) [18] |
| `move` | (0.4, 0.14, 0.3, 1) | visible start→end, departs from rest | Carbon standard-expressive [15]; M3 standard (0.2, 0, 0, 1) [9]; Atlassian in-out bold (0.4, 0, 0, 1) [19] |
| `leave` | (0.3, 0, 0.8, 0.15) | exits, lift-offs | M3 emph. accelerate [9]; Carbon exit-expressive (0.4, 0.14, 1, 1) [15]; Atlassian (0.6, 0, 0.8, 0.6) [19] |
| `fall` (exact y = t²) | (0.333, 0, 0.667, 0.333) | free fall into contact | math; never decelerate before impact |
| `rise` (exact) | (0.333, 0.667, 0.667, 1) | toss up to apex | math |
| `settle-bezier` | (0.27, 1.06, 0.18, 1) | spring-like arrival when no spring is available (~1% overshoot) | M3's web fallback for standard spatial springs [10] |
| `breathe` | `0.5 − 0.5·cos(2π·n·p)` | idle, bob, sway: velocity-continuous through the seam | Polaris ease-in-out (0.42, 0, 0.58, 1) [20]; framer `easeInOut` [H] |
| `fade` | (0.33, 0, 0.67, 1) | opacity, highlight | Fluent easyEase [18]; M3 effects ζ = 1 [10] |
| `linear` | (0, 0, 1, 1) | constant mechanical rate only | Fluent [17]; Polaris [20] |

Cap: ≤ 5 distinct curves per scene, all from this table, or a stated reason [H rule 08].

### 2.3 Spring presets

Formulas (mass 1, T = perceptual duration in s): `ω = 2π/T`, `k = ω²`, `c = 2ζω`, overshoot `= exp(−πζ/√(1−ζ²))`. Apple's `Spring(duration: 0.5, bounce: 0.3)` → k 157.9, c 17.6 confirms `bounce = 1 − ζ` [23]. SwiftUI `response` ≈ T and `dampingFraction` = ζ [22][23]. On one clock, never run free physics; evaluate the closed form on progress: `x(t) = 1 − e^(−ζωt)·[cos(ω_d t) + (ζω/ω_d)·sin(ω_d t)]`, `ω_d = ω√(1−ζ²)`.

| Preset | ζ (Apple bounce) | Overshoot | Overshoot on a 40-unit (25 px) move | T | k / c | Use | Peers |
|---|---|---|---|---|---|---|---|
| `still` | 1.0 (0) | 0% | 0 px | 0.5 s | 158 / 25.1 | effects, highlight, "when unsure" | Apple `.smooth` [22]; M3 effects [11] |
| `settle` | 0.9 (0.1) | 0.15% | 0.04 px | 0.63 s | 100 / 18 | object moves (default) | Hairline k100 c18 [H]; M3 standard spatial [11] |
| `snappy` | 0.85 (0.15) | 0.6% | 0.15 px | 0.5 s | 158 / 21.4 | small parts, lids | Apple `.snappy` [22] |
| `soft` | 0.8 (0.2) | 1.5% | 0.4 px | 0.5 s | 158 / 20.1 | larger travel ≥ 80 units | M3 Expressive default spatial ζ 0.8 / k 380 [11] |
| `land` | 0.7 (0.3) | 4.6% | 1.2 px | 0.5 s | 158 / 17.6 | one character settle per loop | Apple `.bouncy` [22][23] |
| ceiling | 0.6 (0.4) | 9.5% | 2.4 px | — | — | do not exceed | M3 Expr. fast ζ 0.6 [11]; Apple: caution > 0.4 [22] |

Note: framer-motion's duration-based spring defaults to `bounce: 0.25` (ζ 0.75, 2.8%) [24]; always set it explicitly. Most good springs do not bounce at all [25].

### 2.4 Squash, stretch, and amplitude (blob avatars, 40–56 units)

| Effect | Range | ≈ on 40 units | Rule |
|---|---|---|---|
| Breath (moving hold) | scaleY +2–4%, scaleX ÷ same | 0.5–1 px | origin at feet, sine, 4–5 s [45] |
| Anticipation squash | 4–8% | 1–2 px | 120–250 ms, hero only |
| In-air stretch | 4–8% along path | 1–2 px | only at peak speed [2] |
| Landing squash | 8–12% | 2–3 px | recover ≤ 200 ms; one `land` rebound |
| Travel settle | 1–2 px peak | — | ζ 0.7 on travel ≥ 40 units; ζ ≥ 0.9 below |
| Appendage/prop lag | 40–100 ms | — | ≤ 1 visible oscillation [2] |
| Hop arc apex | 10–25% of horizontal travel | — | airtime ∝ √height |
| Non-hero drift | ≤ 4 px per beat | ≤ 6 units | R4 |
| Perceptual floor | ≥ 0.5 px amplitude | ≥ 0.8 units | otherwise delete it |

Softer material → more squash; rigid props don't squash [2].

### 2.5 Stagger and choreography

| Item | Value | Source |
|---|---|---|
| Step | 40 ms default (30–60) | Hairline rule 02 [H] |
| Order | by distance from origin, `|i − a| × step`; never random | [H]; [17] |
| Total cascade | ≤ 300 ms (hard cap 500) | Carbon [16] |
| Grouping | minor elements may move together as one unit; important ones get more prominent, longer motion | Fluent [17] |
| Offset meaning | temporal offset tells "separate"; synchrony tells "one object" | [3] |

### 2.6 Holds and beats

| Beat | Value | Source |
|---|---|---|
| Readable pose | ≥ 300 ms | scene fixation ≈ 330 ms [40] |
| Focal handoff gap | ≥ 500 ms | saccade latency ≥ 150–175 ms + fixation [40] |
| Payoff hold | 600–1200 ms | house |
| Seam rest | ≥ 600 ms and ≤ 20% of loop | house, [32] |
| Rest + moving hold | 40–60% of loop | house |
| Blink | 100–150 ms (≤ 400), gaps 2–10 s | [44] |
| Breath | 4–5 s, inhale 2 : exhale 3 | [45] |

### 2.7 Where sources disagree (and what this library uses)

| Topic | Disagreement | Use here |
|---|---|---|
| Stagger step | 20 ms (M1 [14], Carbon rows [16]) vs 30–60 ms (Hairline [H]) | 40 ms. At 2–6 items in a 250 px tile, 20 ms reads as simultaneous |
| Max duration | > 500 ms "a drag" (NN/g [26]); < 300 ms (Emil [28]) vs 700–1000 ms for ambient (M3 [9]) | Loops are ambient and non-blocking, so travel can take up to 1200 ms; effects stay ≤ 250 ms |
| Bounce | M3 Expressive ζ 0.6–0.8 [11] vs Apple bounce 0 default [22] vs framer bounce 0.25 [24] | ζ ≥ 0.8; one ζ 0.7 settle per loop (calm, premium) |
| Default ease | ease-out (NN/g [26], Emil [28]) vs `ease` "for elegance" (Emil on Sonner [28]) vs "avoid default ease" (Headspace [4]) | Asymmetric arrival curves (`lift`); symmetric only for periodic idle |
| Reduced motion | swap motion for fades (Apple [38], Emil [28]) vs off and instant (Atlassian [19]) | Static designed still; at most one slow highlight swap |
| Seam | designed hold at the join vs keep velocity continuous [32] | The action channel rests at the seam; living channels stay periodic through it |

---

## 3. Amateur tells → fix

| Tell | How to spot (250 px / frame review) | Fix |
|---|---|---|
| Linear motion on bodies | constant speed start-to-stop, robotic | story curve (§2.2); linear only for mechanical rates [15][17] |
| Everything moves at once | > 2 things moving in a frame; no focal point | 1 primary + 1 secondary; park the rest in holds [2][19][17] |
| Uniform timing | every move 700 ms with the same curve | re-time by distance (§2.1); ≥ 3 durations [1] |
| Over-bounce / rubber | > 1 visible oscillation; ζ < 0.6; `backOut` | `settle`/`soft`; one `land` per loop [22][11] |
| Jitter / shimmer | sub-px wobble, stroke crawl | ≥ 0.5 px amplitude or delete; transform `<g>` wrappers [29] |
| Popping | appears in < 100 ms, or scale from 0 | ≥ 150 ms decelerating enter; scale from ≥ 0.9; enter from behind an occluder [26][12] |
| Mismatched gravity | equal-height hops with unequal airtimes; heavy = light | one g; airtime ∝ √h; heavy is slower to start and stop [2] |
| Floaty fall | descent slows before contact | `fall` curve into contact + squash on the impact frame [2] |
| Opacity cross-fade on solids | ghosted double exposure; line through a plate | fade-through or occluder swap; ≤ 150 ms at peak velocity [13][12] |
| Rewind feel | return replays the outbound path backwards | different return curve, arc, or route, or a forward-cycling story [32][33] |
| Seam pop | jump or velocity kink at p = 0 | match value + velocity; seam in rest; periodic channels [31][32] |
| Statue freeze | avatar motionless > 2 s | breath + blink moving hold [1][4] |
| Metronome idle | avatars breathe and blink in sync | ≥ 15% phase offsets; irregular blink gaps [6] |
| Mushy easing | symmetric default ease everywhere | asymmetric emphasized curves [4] |
| Scaling strokes | squash thickens or thins lines | `non-scaling-stroke` or reshape geometry [43][H] |
| Centre-pivot squash | feet leave the ground while squashing | `transform-box: fill-box`, origin at contact [29] |
| Cold start / dead stop | hero starts with no prep; parts freeze on stop | anticipation (R14) + follow-through (R15) [2] |
| Secondary steals focus | prop reaction bigger or earlier than the hero | ≤ ½ amplitude; after the hero's contact [1] |
| Twins | mirrored avatars or symmetric poses | vary pose, timing, and phase [1] |
| Two highlights | two bright strokes in one frame | non-overlapping handoff windows [H] |

---

## 4. Loops and reduced motion

### 4.1 Loop anatomy (10 s template; scale fractions for 8–12 s)

```
p   0.00     0.10   0.18            0.45       0.60           0.85      1.00
    |rest····|antic.|  hero action   |  payoff  | return /      |settle···|
    |(seam)  |      |  (+1 secondary)|   hold   | 2nd phrase    | (seam)  |
    breath ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~  (2 × 5 s sine)
    blink        ·                          ·              ·    (irregular, deterministic)
```

- **Seam in a rest.** A ≥ 600 ms rest spans p = 1 → 0 for the action channel. Living channels (breath, bob) keep moving periodically through it, so no velocity stalls [32]. Easing both ends to zero stalls the loop unless the hold is designed [32].
- **Periodic channels divide the loop.** Period = `loopMs / n` with integer n: 10 s → 5, 2.5, 2 s; 12 s → 6, 4, 3 s; 8 s → 4, 2 s. Pick different n across channels (e.g. 2 and 5) so resets don't line up except at the seam [33].
- **No rewind.** The return differs from the outbound move (`move` out, slower `lift` back at 1.2–1.5×, different arc), or the story cycles forward: exit one side, enter the other [32][33].
- **Hide resets.** Cast swaps (`useLoopIndex` + `key`) and teleports happen only while occluded, offstage, or fully faded at rest. Use fade-through, never two avatars cross-fading in one spot [13][H].
- **Author keyframes with output[0] === output[last] at input 0 and 1.** `progress` is `(t % loopMs)/loopMs` and never renders 1, so the seam frame is never duplicated [H][31].
- **One clock.** No free-running springs, timers, or `time`-derived visuals; use closed-form spring easings on `progress` (§2.3) [H].
- **Seam test.** Render p ∈ {0.98, 0.99, 0.995, 0.0, 0.005, 0.01} via `SceneProgressOverride`: per-element deltas must be steady with no jump. Then watch 3 loops at speed while looking away and back; the restart must not draw the eye [31][32][33].
- **Variety without randomness.** Duolingo avoids repetitive idles by combining variants [6] and layering blinks independently of body motion [5][7]. Here, cycle cast or expression per loop (`useLoopIndex`), and run blinks as their own channel.

### 4.2 Reduced motion

- **Which criteria apply.** WCAG 2.3.3 (AAA) covers interaction-triggered motion [34]. WCAG 2.2.2 (Level A) covers auto-starting motion > 5 s beside other content, which needs pause, stop, or hide [35]. These loops fall under 2.2.2 for *all* users, so provide a product-level pause, or stop into the still after N loops, and sleep offscreen [35][29][H rule 07].
- **Under `prefers-reduced-motion: reduce`:** render the designed still, with no transforms, zoom, parallax, depth, or blur [38][36][37]. `useFireOnce` and `useLoopIndex` already stand down, and nothing may derive from `time` because it keeps running [H]. WCAG's definition excludes colour/opacity from "motion animation" [34] and these are unlikely triggers [37], so one slow highlight swap is permissible. The default is fully static [19].
- **Choosing the still:** (a) the payoff or rest frame shows the verb, not the setup. (b) The bright stroke is on the subject. (c) Avatars hold readable, asymmetric silhouettes, eyes open, not mid-squash, blink, or fade. (d) The full cast is present with no ambiguous overlaps. (e) It's a composed rest per Hairline rule 05. Set `reducedFrame` explicitly per scene; 0.5 is a placeholder, not a choice [39][H].
- **Test:** toggle the OS setting while mounted; the still must appear without reload [39].

---

## 5. Rubric deltas (probes for 9+; caps override the score)

Global restraint probe: "Name one moving element whose removal would improve the loop." If one exists, Polish ≤ 8.5. Good motion goes unnoticed as noise yet carries the idea [15][21][30].

**Staging / readability**
- 9+: a still at any sampled p (every 0.02), viewed at 250 px, names the verb in one glance. Gist is extracted in the first fixation [40].
- 9+: ≤ 1 primary + ≤ 1 secondary moving at every sample; the highlight is always on the primary; handoffs ≥ 500 ms apart [2][40][H].
- 9+: every avatar's key pose reads in silhouette, not hidden behind a plate [2].
- Cap 8.0: two competing focal actions, or the idea needs more than one loop to read.

**Timing / rhythm**
- 9+: each move within ±25% of `70·√units` ms; ≥ 3 distinct durations; fast:slow ≥ 1:2.
- 9+: read poses ≥ 300 ms; payoff 600–1200 ms; rest 40–60%; exits ≤ 0.8× entrances; linked phrases overlap [2][26].
- Cap 8.0: 3+ consecutive moves with identical duration and curve, or any non-blink tween < 100 ms.

**Weight / physics**
- 9+: one gravity (airtime ∝ √h within ±15%); falls accelerate to contact; every hop arcs [1][2].
- 9+: `scaleX·scaleY` within 1 ± 0.03; pivot at contact; strokes constant; overshoot 1–2 px where intended, ≤ 0.5 px elsewhere [2][43].
- Cap 8.0: floaty fall, volume gain or loss, or feet sliding or lifting during squash.

**Character appeal**
- 9+: no avatar still > 2 s; breath 4–5 s with an asymmetric inhale/exhale; blinks 100–150 ms at irregular gaps [44][45].
- 9+: avatars de-phased with no twins; the hero anticipates; expression changes land at the start or end of a move, not mid-move [1].
- 9+: personality comes from timing. The same two poses read differently through spacing and holds [2].
- Cap 8.0: statue freeze, synchronized idles, or mechanical (linear or uniform) character motion.

**Loop seam**
- 9+: frame-stepping p 0.98 → 0.01 shows steady deltas; the seam sits in a ≥ 600 ms rest [31][32].
- 9+: no rewind; cast swap invisible; every periodic channel divides `loopMs` [33].
- 9+: after watching 3 loops, the reviewer cannot point to the restart.
- Cap 7.5: any visible pop or velocity kink at p = 0.

**Hairline style compliance**
- 9+: exactly one bright stroke at every sample; handoff windows never overlap; stroke widths never change [H].
- 9+: curves from §2.2 (`EASE_LIFT` for discrete beats); linear only for mechanical motion; no fills, glows, or opacity tricks on plates [H].
- 9+: the rest/reduced still is composed and reads at 240–250 px [H].
- Cap 8.0: two bright places, scaled strokes, or an invented curve or spring with no stated reason.

**Polish**
- 9+: no shimmer, jitter, or popping; stagger distance-ordered at 30–60 ms with total ≤ 300 ms; SVG transforms on `<g>` with fill-box origin [29][H].
- 9+: deliberate `reducedFrame`; nothing derived from `time`; offscreen sleep; a pause or stop path exists [35][H].
- 9+: only group transforms or `useAnimatedSolid` reshapes; no per-frame path rewrites of unchanged values [8][H].
- Cap 8.5: any tell from §3 is present.

---

## 6. Polisher moves (ranked by impact ÷ risk)

| # | Move | Principle | Guard against overdoing it |
|---|---|---|---|
| 1 | **Subtract**: still or delete the least necessary moving element | staging, purpose [2][21][30] | Keep the characters' moving hold and the hero beat |
| 2 | **Re-time by distance, insert holds** | timing [2] | ±25% of `70·√units`; no move > 1200 ms; rest ≤ 60% so the scene still lives |
| 3 | **Fix easing semantics**: arrive `lift`, leave `leave`, fall `fall` | slow in/out [1][26] | ≤ 5 curves per scene; never ease out the end of a fall |
| 4 | **Seam polish**: move the seam into a rest, match velocities, hide swaps | loop continuity [31][32] | Seam rest ≤ 20% of loop; never cross-fade to hide a seam |
| 5 | **Anticipation on the hero move** | anticipation [2] | ≤ 20% of travel, ≤ 250 ms, hero only (anticipating everything reads twitchy) |
| 6 | **Overlap and follow-through** on props and appendages | follow-through [2] | Lag 40–100 ms; ≤ 1 visible oscillation; secondary parts only |
| 7 | **Contact squash/stretch** on hops and landings | squash and stretch [2] | ≤ 12%; area-preserved; pivot at contact; recover ≤ 200 ms; strokes constant |
| 8 | **Arc the paths** | arcs [1] | Apex 10–25% of travel; mechanical parts stay straight |
| 9 | **Moving hold**: de-phased breath + irregular blinks | moving hold [1][4] | ≤ 1 px; blinks never on the hero's key frame; ≤ 3 blinks per avatar per loop |
| 10 | **One micro-settle** on the hero landing (`land`) | weight [22] | ζ 0.7, 1–2 px peak, once per loop, never on opacity or highlight |
| 11 | **Highlight choreography**: hand off the bright stroke right after the anticipation, 150–250 ms `fade` | staging [H] | Never two bright places; never pulse it decoratively |
| 12 | **Distance-ordered stagger** for repeated parts | offset and delay [3][H] | 30–60 ms, total ≤ 300 ms, never random |
| 13 | **Secondary reaction**: one prop answers the hero | secondary action [1] | ≤ ½ amplitude; starts after the hero's contact, not with it |
| 14 | **Reduced-motion still + perf pass** | accessibility [34][35][38] | Pick the frame; don't recompose the animation to suit the still |

---

## 7. Sources

**Principles and character**
1. Twelve basic principles of animation (Thomas & Johnston) — https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation — Volume-constant squash; secondary action must support, not upstage; moving hold prevents lifelessness; avoid "twins".
2. Lasseter, *Principles of Traditional Animation Applied to 3D Computer Animation* (Pixar, 1987) — https://users.cs.northwestern.edu/~animation/Lasseter_1987.pdf — Volume constant; one idea seen at a time; timing defines weight; overlap actions; stage in silhouette.
3. Willenskomer, UX in Motion Manifesto — https://medium.com/ux-in-motion/creating-usability-with-motion-the-ux-in-motion-manifesto-a87a4584ddc — Offset and delay tells "separate"; synchrony tells "grouped".
4. Headspace brand guidelines: Motion — https://live.standards.site/headspace/motion — Avoid default "easy ease"; blink and glance durations create life; leave ample time between accents.
5. Duolingo: How we animate world characters — https://blog.duolingo.com/world-character-visemes/ — Idle and reaction states run as separate systems from mouth and blink layers.
6. Rive: Duolingo's Lily — https://rive.app/blog/duolingo-s-ai-powered-video-call-brings-lily-to-life — 8 head × 8 body idles (64 combinations) prevent repetitive idle loops.
7. Rive: State machine overview — https://rive.app/docs/editor/state-machine/state-machine — Layers play at once; blink on its own layer over idle.
8. Lottie (Airbnb): General tips — https://airbnb.gitbook.io/lottie/after-effects/general-tips-and-guidelines — Parent transforms; avoid per-vertex path keyframes and per-frame wigglers.

**Production motion systems**
9. Material 3: Easing and duration tokens — https://m3.material.io/styles/motion/easing-and-duration/tokens-specs — Emphasized/standard beziers; 50–1000 ms scale; extra-long reserved for ambient.
10. Material 3: Motion physics (how it works, specs) — https://m3.material.io/styles/motion/overview/how-it-works · https://m3.material.io/styles/motion/overview/specs — Spatial springs may overshoot; effects springs never do; web bezier conversions.
11. androidx Material 3 motion tokens — https://github.com/androidx/androidx/blob/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ExpressiveMotionTokens.kt — Standard spatial ζ 0.9 (k 1400/700/300); Expressive ζ 0.6/0.8/0.8 (k 800/380/200); effects ζ 1.
12. Material 3: Applying transitions — https://m3.material.io/styles/motion/transitions/applying-transitions — Clean fades: fully fade out before fading in; keep any cross-fade quick.
13. Material 2: Choreography — https://m2.material.io/design/motion/choreography.html — Cross-fades create messy frames; fade-through; time fades to peak velocity.
14. Material 1: Choreography — https://m1.material.io/motion/choreography.html — Stagger entrances no more than 20 ms apart, in one clear direction.
15. IBM Carbon: Motion — https://carbondesignsystem.com/elements/motion/overview/ — Productive vs expressive curves; non-linear duration by distance; "if users notice motion often, reduce it".
16. IBM Carbon: Choreography — https://www.carbondesignsystem.com/building-blocks/foundations/motion/choreography — 20 ms stagger; keep the total within 500 ms.
17. Fluent 2: Motion — https://fluent2.microsoft.design/motion — Poor choreography looks cheap; moving everything together creates ambiguity; linear only for constant rates.
18. Fluent UI tokens — https://raw.githubusercontent.com/microsoft/fluentui/master/packages/tokens/src/global/curves.ts — Decelerate/easy-ease beziers; 50–500 ms durations.
19. Atlassian Design: Motion — https://atlassian.design/foundations/motion — One clear focal point; exits faster than entrances; personality through restraint; reduced motion is off and instant.
20. Shopify Polaris: Motion tokens — https://polaris-site-prod-kit.shopify.prod.shopifyapps.com/tokens/motion — 50 ms-step duration scale; linear for spinners; ease-out "use sparingly".
21. Apple HIG: Motion — https://developer.apple.com/design/human-interface-guidelines/motion — Purposeful, brief, precise; never the only carrier of information.
22. Apple WWDC23: Animate with springs — https://developer.apple.com/videos/play/wwdc2023/10158/ — Duration + bounce; bounce 0 by default; 0.15 barely bouncy, 0.3 noticeable, caution above 0.4.
23. Apple SwiftUI `Spring` — https://developer.apple.com/documentation/swiftui/spring — `Spring(duration: 0.5, bounce: 0.3)` = k 157.9, c 17.6 (so bounce = 1 − ζ).
24. Motion (framer-motion): Transitions — https://motion.dev/docs/react-transitions — `bounce` 0 is critically damped; duration-spring default bounce 0.25; `visualDuration`.
25. Josh Comeau: Spring physics — https://www.joshwcomeau.com/animation/a-friendly-introduction-to-spring-physics/ — Most springs shouldn't bounce; don't use springs for colour or opacity.

**Restraint and perception in UI**
26. NN/g: Animation duration — https://www.nngroup.com/articles/animation-duration/ — 100–500 ms; 100 ms is the floor of perceivable motion; entrances longer than exits; arcs look natural.
27. NN/g: Animation for attention — https://www.nngroup.com/articles/animation-usability/ — Peripheral, self-propelled motion captures attention; slow, low-displacement motion suits non-user-initiated content.
28. Emil Kowalski: Great animations — https://emilkowal.ski/ui/great-animations — Purpose, speed, interruptibility; easing should fit the product's vibe.
29. Vercel: Web Interface Guidelines — https://vercel.com/design/guidelines — Honor reduced motion; correct transform origin; SVG transforms on `<g>` with fill-box; autoplay > 5 s needs controls.
30. Stripe Checkout animations (Villar) — https://medium.com/bridge-collection/improve-the-payment-experience-with-animations-3d1b0a9b810e — If removing an animation breaks nothing, it's superfluous; polish signals trust.

**Loops**
31. Rokoko: Loop animation — https://www.rokoko.com/insights/loop-animation — Match start/end pose and curves; the loop point should be invisible at normal speed.
32. Zuhuri: Seamless loops — https://zuhuri.com/learn/stories/seamless-loops/ — The join needs matching value *and* velocity; easing both ends to zero stalls unless the hold is designed.
33. ZKO: Loops that don't announce themselves — https://zko.world/blog/zko-endless-loop-animation-craft — Offset cycles so resets don't align; hide resets where attention is elsewhere.

**Accessibility**
34. WCAG 2.3.3 Animation from Interactions — https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html — Interaction-triggered motion must be disableable; colour/opacity are not "motion animation".
35. WCAG 2.2.2 Pause, Stop, Hide — https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html — Auto-starting motion > 5 s beside other content needs pause, stop, or hide (Level A).
36. web.dev: prefers-reduced-motion — https://web.dev/articles/prefers-reduced-motion — `reduce` means remove all non-essential movement; detect in CSS or JS.
37. Val Head: Safer web animation (A List Apart) — https://alistapart.com/article/designing-safer-web-animation-for-motion-sensitivity/ — Triggers are relative size, mismatched direction/speed, and distance; opacity/colour are rarely problems.
38. Apple HIG: Accessibility — https://developer.apple.com/design/human-interface-guidelines/accessibility — Under Reduce Motion: cut repetitive, peripheral, and scaling motion; tighten springs; use fades; no blur or depth.
39. Accessible Lottie animation — https://sergeydesigner.pro/guides/accessible-lottie-animation.html — The reduced-motion still must be deliberately selected; the first frame is often blank or unfinished.

**Perception**
40. Rayner (1998), Eye movements and information processing — https://andrewd.ces.clemson.edu/courses/cpsc881/papers/reading/Ray98_readingSurvey.pdf — Fixations last 200–300 ms (scene ≈ 330 ms); saccade latency ≥ 150–175 ms.
41. Multiple object tracking — https://en.wikipedia.org/wiki/Multiple_object_tracking — Tracking capacity is limited; the predictive benefit vanishes beyond 1–2 targets.
42. CSS Values 4: reference pixel — https://www.w3.org/TR/css-values-4/#reference-pixel — 1 CSS px ≈ 0.0213° of visual angle at arm's length.
43. MDN: `vector-effect` — https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/vector-effect — `non-scaling-stroke` keeps stroke width constant under non-uniform scale.
44. Blinking — https://en.wikipedia.org/wiki/Blinking — Blink 100–150 ms (up to 400); 2–10 s between blinks.
45. Respiratory rate — https://en.wikipedia.org/wiki/Respiratory_rate — 12–15 breaths/min at rest; about 2 s inhale, 3 s exhale.

**[H] House:** `hairline-rules.md` (rules 02, 04, 05, 06, 07, 08), `packages/scenes/src/hairline/useSceneClock.ts`, `packages/scenes/src/hairline/index.ts`. Key points: one highlight; stagger 30–60 ms by distance; 700 ms on (.32, .72, 0, 1); spring k100 c18 m1; nothing linear; rest is the thumbnail; everything derives from `progress`.
