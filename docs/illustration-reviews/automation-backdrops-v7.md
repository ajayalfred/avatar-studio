# Automation v7 — lighter backdrops, retained motion

This update changes only the shared backdrop opacity stops to 1% / 3% / 8%. Foreground geometry, action/reaction sequences, timing, controls and lifecycle behavior carry from [owner-verified v6](automation-motion-native-v6.md). It introduces no new motion approval.

The frozen evidence is `outputs/new-scenes/automation-backdrops-v7/`: 132 actual SVG frames, source-file hashes, labeled light/dark 160px and 320px PNGs, and stop-only comparison records. All 132 complete frame DOMs match v6 after only the three stop changes. Sixty moving/rest opacity probes pass, including broken controls and a second accent.

The designated independent reviewer separately confirmed the backdrop-only change: all 132 stop-only comparisons, twelve rest opacity probes, and 24 rest PNG comparisons pass. Its actual scope and six rest hashes are in [the independent confirmation](automation-backdrops-v7-independent.md). This confirmation does not reopen the v6 action review.

`approved.json.motion_verifications` binds the six current source sets and all 132 frame hashes to this report; historical `motion_studies` records remain unchanged. The source hash now also includes `controls.js` and `InkIllustration.jsx`, because the shared backdrop tokens/frame are visual dependencies. Validate with:

```sh
node scripts/check-ink-review.mjs --motion --input outputs/new-scenes/automation-backdrops-v7/source
```

No browser checks or external downloads were used. Commit and push requests go exclusively to Repo Pusher session `77290926295025`.
