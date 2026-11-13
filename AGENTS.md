# Omnitar Studio agent instructions

Read `docs/SVG_AVATAR_ANIMATION.md` before changing this app. It records exact approved geometry, orbital motion, expression deadlines, automatic/manual playback, materials, rejected experiments, and verification lessons.

- Preserve the latest intended UX. Defaults are Flat 2D, light theme, Flat material, 96px size, and independent automatic facial cycling. A named face stops cycling until reload. Body motions and videos never autoplay.
- Blinking is independently timed per avatar, including after named facial selections and visibility/tab resume. Keep both eyes together within one avatar; never share a blink clock across the cast.
- Keep all 25 named avatars, historical image ordering, and the three completed rotations. Preserve media pixels and transparency.
- Glassy uses primary-colored facial details in both themes, with softly diffused colored edges and a clear center. No white reflection ellipses, white faces, or Glossy option.
- Huddle is an off-by-default toggle in its own centered row above body motions. Entering Huddle sets size to 48px. Keep the studio full-width and the narrow, vertically scrolling chat-style list and controls centered on the page. Only avatar groups inside its rows are left-aligned, with 12px above and below each avatar/group and neutral gray dividers. Start the list 24px below the tab underline and fill the available height above the controls. Controls stay below the scroll area; leaving Huddle keeps the currently selected size.
- Huddle is mostly single-avatar rows: the 25-avatar cast uses 10 singles, three pairs, and three trios, mixed through the list. Keep at most three per group. Trios form triangles pointing randomly up or down, with direction fixed until the next huddle. Trios overlap more tightly; pairs retain their slightly looser spacing. Preserve color-aware companion selection, original avatar colors, and live facial/body state.
- React owns UI state. The animation controller owns live SVG attributes and must clean up every listener, timer, and RAF on unmount, including StrictMode.
- Do not edit generated files by hand. Geometry/material sources remain in `work/flat-avatar/`; use the generation command documented in README. Keep the standalone HTML usable.
- Do not print `outputs/avatar-progression.html`; it embeds roughly 41 MB of media.
- Keep changes and verification proportional. Use observable behavior and current UX expectations. Never weaken unrelated tests or bypass hooks/access restrictions.
- Use local tests and source review for verification. Do not run browser-based checks unless the user explicitly requests them again.
- Work directly without subagents. This applies to all project work, including avatar production; use subagents only if the user explicitly requests them again.
- Do not resume canceled Blender work or restore deleted motions/avatars without a new user request.
- Do not message others, publish, deploy, or install a global skill without authorization.

See README for the current React source map, development/build commands, and checks. The Markdown guide is project-local so future agents can discover it without relying on this conversation or a global skill installation.
