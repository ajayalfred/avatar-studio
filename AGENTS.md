# Omnitar Studio agent instructions

Read `docs/SVG_AVATAR_ANIMATION.md` before changing this app. It records exact approved geometry, orbital motion, expression deadlines, automatic/manual playback, materials, rejected experiments, and verification lessons.

- Preserve the latest intended UX. Defaults are Flat 2D, light theme, Flat material, 96px size, and independent automatic facial cycling. A named face stops cycling until reload. Body motions and videos never autoplay.
- Keep all 25 named avatars, historical image ordering, and the three completed rotations. Preserve media pixels and transparency.
- Glassy uses primary-colored facial details in both themes, with softly diffused colored edges and a clear center. No white reflection ellipses, white faces, or Glossy option.
- React owns UI state. The animation controller owns live SVG attributes and must clean up every listener, timer, and RAF on unmount, including StrictMode.
- Do not edit generated files by hand. Geometry/material sources remain in `work/flat-avatar/`; use the generation command documented in README. Keep the standalone HTML usable.
- Do not print `outputs/avatar-progression.html`; it embeds roughly 41 MB of media.
- Keep changes and verification proportional. Use observable behavior and current UX expectations. Never weaken unrelated tests or bypass hooks/access restrictions.
- Work directly without subagents. This applies to all project work, including avatar production; use subagents only if the user explicitly requests them again.
- Do not resume canceled Blender work or restore deleted motions/avatars without a new user request.
- Do not message others, publish, deploy, or install a global skill without authorization.

See README for the current React source map, development/build commands, and checks. The Markdown guide is project-local so future agents can discover it without relying on this conversation or a global skill installation.
