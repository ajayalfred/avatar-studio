# Automation frames carried through Factory integration

Adding the eight Factory animations changes `NewScenesAnimatedGallery.jsx`, which is included in the existing Automation motion source records. The six Automation artwork components, action samplers and controllers are unchanged.

Re-exported all 132 Automation SVG frames using `scripts/export-automation-motion.mjs` into `outputs/new-scenes/automation-factory-integration-v1/source`. Every complete SVG SHA256 exactly matches its prior `approved.json.motion_verifications` frame record from the lighter-backdrop revision. This is a dependency-record refresh with no new visual or action approval. The [native v6 action verification](automation-motion-native-v6.md) and [v7 backdrop confirmation](automation-backdrops-v7.md) remain the behavior evidence.

Current source-file and frame hashes are recorded in `approved.json.motion_verifications`. The original independent `motion_studies` entries and all 40 static approvals remain unchanged. No browser checks were used.
