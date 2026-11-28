# New Scenes Animated

Open `#/new-scenes-animated`, immediately after New Scenes in the header. The page shares the existing gallery shell, rail, section layout, size, accent and theme stroke controls, and defaults to 320px squares. Only Daily Briefing is populated. Later squares stay empty until the user approves the preceding animation and authorizes the next one. The original New Scenes page keeps its static illustrations; its owner separately requested the same 320px default.

Daily Briefing has a 2.6-second entrance with overlapping tracks. The backdrop, window, desk, sun, cup, laptop and paper start during the first 620ms. The three briefing checks still complete in order, by 2400ms. The finished drawing then has staggered coffee steam, a 2.5-unit sunrise drift, 1.2% backdrop breathing, a 2.5-unit paper-tip curl, and a quiet screen cursor. The paper's opaque surface and detail clip share the same live contour. No scene notes appear below Pause and Replay.

React owns controls; one controller owns live SVG attributes. Its clock freezes on user pause, hidden pages, offscreen visibility and collapsed sections. It releases its RAF, observers and media/page listeners on unmount, including StrictMode. Reduced motion paints the completed still with one static steam wisp and no cursor or paper deformation. Palette, size, theme and layout changes preserve the mounted SVG and playback phase.

The files in `src/new-scenes/animated/` own this study. `DailyBriefingAnimated.jsx` separates the retained Daily Briefing geometry into semantic motion layers. `briefing-motion.js` provides the deterministic sampler and SVG binding; `briefing-controller.js` owns lifecycle scheduling. `NewScenesAnimatedGallery.jsx` populates only approved work in the shared gallery shell.

Generate frozen SVG frames from the actual sampler, then render versioned evidence without a browser:

```sh
node scripts/export-briefing-motion.mjs --output outputs/new-scenes/animated-briefing-v3/source
node scripts/render-ink-review.mjs --input outputs/new-scenes/animated-briefing-v3/source --output outputs/new-scenes/animated-briefing-v3 --sharp-module /path/to/sharp
node scripts/check-ink-review.mjs --motion --input outputs/new-scenes/animated-briefing-v3/source
node --test tests/new-scenes-animated.test.mjs tests/app.test.mjs
```

Review exports contain 160px and 240px light/dark frames, labeled sheets, SVG hashes, and a source manifest for all five motion files. Motion review evidence is recorded separately from static drawing approvals in `docs/illustration-reviews/approved.json`; the default static review check remains unchanged. A queued review request never constitutes approval.
