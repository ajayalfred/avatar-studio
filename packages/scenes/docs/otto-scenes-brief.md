# Brief: Otto & Friends — Hairline isometric scene library (shared context for all workers)

## Where
- Repo: /Users/ajay.alfred/Documents/Code/Omnigent UX (Vite + React 19). Dev server already running on
  http://localhost:3004 — never start another.
- Page: /omnigent-motion → src/components/OmnigentMotionPage.tsx (3×3 grid of tiles, 6px gap, 6px radius,
  mono index labels "01"…"09").
- Box 1 = Hairline factory iframe (src/hairline/avatar-factory.figure.js). Leave it as is.
- Box 2 = currently src/components/motion/AvatarAssemblyLine.tsx → to be replaced by FactoryScene.
- Boxes 3–9 empty → filled with scenes.

## Visual language (non-negotiable)
Box 1 is the style reference: Hairline isometric line art with SMOOTH, ROUNDED solids. The current box 2
(AvatarAssemblyLine.tsx) shows what to avoid: sharp polygon boxes with every edge drawn.
Read before drawing:
- .agents/skills/hairline-create/rules.md (all ten rules)
- .agents/skills/hairline-create/concepts.md
- the index comment at the top of .agents/skills/hairline-create/kernel.js
- .agents/skills/hairline-create/examples/terrain.js and riffle.js

Rules for every scene:
- Camera: 2:1 isometric, Cam(az, 0.5, S). Use az 135 so lines/paths run top-right → bottom-left.
  Fit everything inside the viewBox at the most extreme pose.
- Every solid = rounded rings + prism: one silhouette stroke and ONE dim crease. Never draw vertical
  corner lines or sharp corners. Cylinders with circ(R, ≥20). Large radii for big rounds.
- Plates filled with the ground colour (var(--background)); paint back to front by ascending
  `scene.depth(x, y)` from the shared hairline/ primitives (CORRECTION: "x+y" is only right at az 45; at
  az 135 nearer = larger x − y), so nearer solids honestly hide farther ones.
- Palette is strokes only: silhouette var(--muted-foreground), crease var(--border), exactly ONE bright
  highlight stroke var(--foreground) on whatever is acting right now. No fills (other than ground-colour
  plates), gradients, glows, shadows, or text/digits/icons inside the drawing.
- The ONLY colour is the avatars, plus Otto's pink blob (#ED50A2) where a scene uses it.
- Light theme. Non-scaling hairline strokes (~1px, vector-effect: non-scaling-stroke).
- Silhouette must read at ~250px wide. 3–6 recognisable objects, each with the 2–3 features that make it
  what it is. One idea per scene. The rest frame is already a composition.

## Avatars (@omnitar/react, vendored at vendor/omnitar-react-0.1.0.tgz, already installed)
- `import { Omnitar, type OmnitarHandle } from '@omnitar/react'`; one import per character, e.g.
  `import { otto } from '@omnitar/react/avatars/otto'`; `import '@omnitar/react/styles.css'`.
- Cast: otto, pip, blob, squircle, mochi, gemma, dewey, bean, nimbus, clover, hugo, orbit, tilda, brio,
  felix, koda, milo, margo, penny, ziggy, sol, bibi, echo, faye, puff.
- Props: avatar, size, material (flat|felt|satin|ghostly), theme="light", expression (auto|neutral|happy|
  curious|focused|thinking|wink|aha|listening|reassure|look), activity (planning|reading|coding|tools|null),
  costume="santa-hat", eyes, decorative, aria-label.
- Ref (OmnitarHandle): play('jump'|'bounce'|'lean'|'hop-return'|'shuffle'|'jump-spin'|'vertical-spin'|
  'enter-up'|'random'), express(name), setExpression(mode), setActivity(nameOrNull). Fire from the scene
  clock with useMotionValueEvent, at most once per loop.
- Full API docs: node_modules/@omnitar/react/README.md (and dist/index.d.ts).
- Avatars go INSIDE the SVG via <foreignObject> so they share scene coords and scale with the tile.
  Feet anchored on the ground point: x = -size/2, y = -0.86*size (relative to the projected ground point).
- Draw each avatar between the solids behind it and the solids in front of it.
- Existing working example of avatar-in-foreignObject + framer single clock: src/components/motion/AvatarAssemblyLine.tsx.

## Motion
- Autoplay seamless loop 8–12s, NO interaction. ONE clock: framer-motion useTime() →
  progress = (t % LOOP)/LOOP → useTransform keyframes. Everything derives from that one progress value.
- Discrete beats: ease (.32,.72,0,1), ~700ms. Continuous: springs or easeInOut.
- Stagger by distance from the cause, 30–60ms per step.
- Move whole groups with transforms; recompute path strings only when a shape actually changes.
- Hide the loop seam: at wrap, avatars offscreen or faded out.
- Reduced motion (useReducedMotion) → freeze on one composed frame.
- framer-motion version is 12.x (supports useTime, useTransform(fn), useMotionValueEvent, MotionValues as SVG attrs).

## Guardrails
- NO browser automation, Playwright, or Hairline's look.mjs. Verify with builds only.
- `tsc` fails because @types/react isn't installed; ignore that. Verify with vite build.
- Use project DS components for any UI controls. Spacing in multiples of 4px (UI only, not SVG coords).
- Flag any source file over 1000 lines. Don't commit.
