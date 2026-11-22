# Scene docs

| File | Use it for |
|---|---|
| `motion-language.md` | Library-wide timing and feel spec; per-scene conformance lists. Code lives in `src/hairline/motion.ts`. |
| `motion-best-practices.md` | Researched checklist and rubric deltas for smooth, restrained motion. |
| `animation-reviewer.md` | The Animation Director rubric (PASS at ≥ 8.5 on every axis, max 3 rounds). |
| `polisher-brief.md` | Post-review polish pass for one scene: scope, off-limits list, process. |
| `otto-scenes-brief.md`, `empty-states-brief.md` | Original creative briefs for the Playground and Empty-state scenes. |
| `hairline-rules.md` | The Hairline style rules every scene follows. |

The briefs were written while the scenes lived in the Omnigent UX prototype. Paths in them map as follows:

| Omnigent UX | avatar-studio |
|---|---|
| `src/components/motion/hairline/` | `packages/scenes/src/hairline/` |
| `src/components/motion/scenes/` | `packages/scenes/src/scenes/` |
| `src/components/OmnigentMotionPage.tsx` (`/omnigent-motion`) | `packages/scenes/src/ScenesGallery.tsx` (Studio "Scenes" tab) |
| `/omnigent-motion/review?scene=…` | `/?view=scene-review&scene=…` |
| `scripts/capture-scene-frames.mjs` | `packages/scenes/scripts/capture-scene-frames.mjs` |
| `http://localhost:3004` | `http://127.0.0.1:5173` |
| `.agents/skills/hairline-create/rules.md` | `hairline-rules.md` |

## Open items

- **WCAG 2.2.2 Pause, Stop, Hide (deferred).** Every scene autoplays a loop longer than 5 seconds. Before
  these ship outside the prototype, add a user-facing pause control (per tile or per page). Reduced motion
  already pins each scene to its rest frame.
- **Polish pass (deferred).** Residuals per scene are recorded in `motion-language.md` §4; run
  `polisher-brief.md` one scene at a time.
- **Strict type check.** `npm run typecheck --workspace=@omnitar/scenes` reports 12 errors inherited from
  the prototype, which was never type-checked: framer `Easing` called as a function and narrow
  `MotionValue<0 | 1>` generics. Runtime is unaffected; the scene render tests and Vite build pass.
- **Factory re-review.** The steady-stream rework (T = 1.8s, LOOP = 7.2s) has not been re-scored.
