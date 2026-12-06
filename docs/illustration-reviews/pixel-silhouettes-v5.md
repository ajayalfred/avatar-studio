# Pixel Omni silhouette v5 — final independent illustration review

**PASS: all 25 named avatars at details 16, 12 and 8, bound to the FINAL-V2 packet below. No required localized artwork finding remains.**

Reviewer: Illustration Review Agent, session `77290926293501`. Completed: `2026-12-06T04:51:15Z`. This report combines the initial v5 findings, targeted coarse-body corrections, and the latest user-directed Otto v2 review. Initial v5, R2 and the superseded Otto v1 are historical review stages; this approval applies to FINAL-V2 only.

## Exact approval binding

- Frozen packet: `outputs/pixel-omni/silhouette-v5/final-v2/`.
- Manifest SHA256: `6f64d06d5c4cc2c8f1508db97ccc7e6929a7c791c89c994dde6eda7fb66d1c5e`.
- Current cast `src/pixel-omni/flat-cast.generated.json` SHA256: `91facd605be66e9edef0e94b7ca6d447fde8e9dfaac809390d34297d7acba34d`.
- Generator `scripts/generate-flat-pixels.py` SHA256: `ed57376a3384b50ed2a0b05c7d20d0c128995be9c04c3e8f87a78cc903a73e28`.
- Render recipe `scripts/render-flat-pixel-review.mjs` SHA256: `ed9c3c2fe7c297cc7c92ff51d505ecc5e6524679dfd63135ebf122b0e9cb92ac`.
- Otto-only supplemental packet: `outputs/pixel-omni/otto-refinement-v2/`; manifest SHA256 `88ef67e774b3ad40068355ffdfc24437414343438cc8ca1634ccf22fe2689cfa`. Its frozen `reviewed-cast.json` is byte-identical to the approved cast.
- Exact prior-v4 baseline: `outputs/pixel-omni/silhouette-v5/ready/before-cast.json`, SHA256 `31f67cd950c797d79de9d7415438ba10789f30a4f1dad2259ddd3ac8c687aa26`; independently verified against the repository's prior cast at HEAD `65992c7`.
- The 24 non-Otto avatar objects and their 72 SVGs are exact carries from reviewed R3, cast SHA256 `2f32e3292199f7440089c85380d3336b27f0b81d041b9fb281ec255f074873fa`, manifest SHA256 `560176aeecc3e66e823188e257d09f35234b3c8e253a15261975d946463b7114`.

The per-avatar table below is a visual verdict for all 75 detail variants. The SVG hash appendix enumerates the exact files approved. `audit-final.json` independently binds every canonical SVG and all 34 sheet SVG/PNG pairs to this manifest: 143 matching file hashes and 75 reconstructed layer grids. These checks bind the supplied renders to the reviewed canonical geometry.

## Actual visual inspection

Inspected the original complete cast on native 32, 48 and 64px sheets at all three details, in light and dark surroundings, and enlarged at 128 and 240px. Also inspected the original canonical Flat 2D comparison and the prior/after sheets at 48, 64 and 128px. The study material comprised all 68 critter species and all 120 seed samples, actually viewed at both 48 and 144px on their ten supplied sheets.

For R2, freshly inspected all ten revised 8-detail sheets at 32/48/64/128/240px in both surroundings. For R3, freshly inspected the seven revised coarse bodies at the same five sizes in both surroundings. The remaining artwork carried only after exact object/SVG comparisons.

For the latest Otto v2, freshly inspected all three details on the light/dark native 32/48/64px before/after sheets, the light/dark 240px comparisons, the individual open/closed blink sheets, and the current integrated 64px cast sheets in both surroundings. The supplemental and integrated geometry bind to the same current cast. Inspected the user's OG logo and approved-v1 references locally. The v2 drawing retains a rounded five-arm star, bilateral balance, softer body transitions and upturned side tips. It carries neither the logo's dotted decoration nor the small companion or white eyes. These supplied references inform the body silhouette, while the approved pixel face stays intact.

At the default 16-detail/64px setting, the contours and retained expressions remain readable as a family. At 32px, small expression marks reduce to a few screen pixels, but the main silhouette remains clear. Detail 8 is deliberately coarse: caps, shoulders, facets and waist cues simplify, and existing similarities with protected keepers remain. All 16 revised portrait grids are distinct from each other at each detail. This is not a claim that all 25 silhouettes are unique without their palette or face.

## Per-cell final verdicts

Every PASS covers 16/12/8 detail on native 32/48/64px views and enlarged inspection. “Exact keeper” means the entire avatar object, including all three details, equals the v4 baseline. The 24 non-Otto rows additionally carry as exact R3 objects/SVGs into FINAL-V2.

| Avatar | Detail 16 | Detail 12 | Detail 8 | Actual observations |
| --- | --- | --- | --- | --- |
| Otto | PASS | PASS | PASS | Fresh v2: softer mirrored five-arm body and raised side tips follow the requested midpoint between the OG logo and approved pixel v1; the raised face is unchanged from v1 and clears the lower notch. Fresh v2: the coarsest star keeps separated lower arms, upturned side ends and a complete exterior rim. Both eyes and the simplified smile stay on body fill with a clear body row below the mouth. |
| Pip | PASS | PASS | PASS | Wider round contour removes the former pointed-bottom impression; reads as a circle beside Squircle at the default16-detail. Rounder cap and lower taper now read as a circle; complete rim at 32/48/64. |
| Blob | PASS | PASS | PASS | Scalloped top, sides and lower lobes now read as jelly; the retained bright eyes remain clear without extra decoration. Two separated crown lobes restore a jelly cue; keeps broad fill and a complete rim. |
| Squircle | PASS | PASS | PASS | Broad square mass with stepped soft corners separates it from round Pip; preserved face has comfortable margin. |
| Mochi | PASS | PASS | PASS | Exact keeper. Low rounded mound, calm eyes and centered smile remain crisp; exact protected avatar at all three details. |
| Gemma | PASS | PASS | PASS | Pointed apex/base and consistent diagonal shoulders form a clear diamond;12-detail remains faceted. |
| Dewey | PASS | PASS | PASS | Longer narrow apex over a rounded lower bulb gives a clearer droplet; retained eye highlights stay inside the body. |
| Bean | PASS | PASS | PASS | Exact keeper. Asymmetric kidney contour, facial placement and open smile remain intact at all three details. |
| Nimbus | PASS | PASS | PASS | Exact keeper. Wide cloud base and lobed crown remain coherent; closed eyes and smile retain their original pixel placement. |
| Clover | PASS | PASS | PASS | Four broad cardinal lobes read as a rounded petal cross; face stays centered. R2 gives8-detail its own capped cross. |
| Hugo | PASS | PASS | PASS | Squat broad hexagon with flat top and sloped shoulders reads wider than tall Felix at 16/12. Low wide hexagon stays clearly squatter than Felix; face remains supported. |
| Orbit | PASS | PASS | PASS | Wider oval rim preserves the open top aperture; opening remains visibly separate from the face at 32/48/64. |
| Tilda | PASS | PASS | PASS | Tapered triangular sides and a broad seated base stay legible; retained highlighted eyes fit within the sloping walls. |
| Brio | PASS | PASS | PASS | Exact keeper. Beveled red rectangle and bright eyes remain unchanged; clean outline and simple interior at small sizes. |
| Felix | PASS | PASS | PASS | Tall side walls with tapered crown/chin now separate the hexagon from rounder Koda and broad Hugo at 16/12. Narrow tall hexagon with small upper/lower tips differs from the flat-capped capsule. |
| Koda | PASS | PASS | PASS | Deliberate cheek facets and flattened cap give a pebble outline; smile and face remain unchanged. Stepped upper facets and broad lower cheeks give the pebble a distinct coarse contour. |
| Milo | PASS | PASS | PASS | Long upright sides and rounded cap/base make a narrow capsule; retained small facial marks have adequate space. Straight narrow sides and a flat rounded cap/base distinguish the capsule from pointed Felix. |
| Margo | PASS | PASS | PASS | Inward side waist between broad upper/lower sections restores the ticket idea; centered lower face stays supported. Side indentations restore a visible ticket waist without touching the face. |
| Penny | PASS | PASS | PASS | Exact keeper. Notched blue stamp silhouette and face remain exact; smaller detail simplifies its notches as before. |
| Ziggy | PASS | PASS | PASS | Long oblique right side and upright left side make the intended asymmetric right triangle; face remains contained. |
| Sol | PASS | PASS | PASS | Exact keeper. Alternating short rays surround the original warm face; exact keeper across all three details. |
| Bibi | PASS | PASS | PASS | Upper and lower wing pairs separate at the side waist;16-detail butterfly reads clearly at 32/48/64. |
| Echo | PASS | PASS | PASS | Exact keeper. Rounded head and three separated lower arms retain the original octopus-like silhouette at 16/12;8 remains coarse. |
| Faye | PASS | PASS | PASS | Exact keeper. Scalloped fan crown and tapered lower body preserve the original silhouette and friendly face. |
| Puff | PASS | PASS | PASS | Exact keeper. Quiet cushion rectangle and calm face remain exact; low-detail simplification is unchanged. |

## Resolved findings and revision history

**R1 — truncated external rim at detail 8, resolved.** The initial frozen v5 had 13 revised bodies reaching the authored 8×8 grid boundary: Otto, Pip, Blob, Gemma, Dewey, Clover, Hugo, Orbit, Felix, Koda, Milo, Margo and Bibi. There were 54 exposed body-fill boundary cells, against zero in their prior-v4 versions. The actual 32/48/64px PNGs confirmed the missing rim at 78 independently sampled inside/outside pixel pairs across both surroundings. Initial-v5 manifest `18c178615cf102d81e610e2080d5f54a43bca05ba6c38e6c3de069fd8a43f8d8`, cast `864861e79bea9844c343bdde0124bcc0d2a86a66bd1e0e704eab461b307a5647` stayed held.

R2 reserved the outer mask boundary for the external rim and separated Gemma from Clover at detail 8. Independently checked all 54 former exposed coordinates on all six native size/surrounding combinations: 324 actual PNG samples resolved. R2 manifest `fe78a328a5056d0b3f3e8cb6c91a4ebcfd98552fe48883801a2300817aa0b09c`, cast `721d77ce96cc0562232796b0c1af1f1744c8df597314364dbd1d9820c1ecedf9` was not the final catalog approval.

**R2 coarse-body convergence, resolved for the requested refinements.** The rim correction made several revised detail-8 role grids identical, despite different palettes. Main chose a localized correction for Pip, Blob, Hugo, Felix, Koda, Milo and Margo. R3 restored their round cap, jelly lobes, squat hexagon, tall pointed hexagon, pebble facets, narrow capsule and ticket waist. Fresh image inspection and 804 actual rim-pixel samples passed, with no exposed fill in 21,268 logical cardinal-neighbor checks. All 16 revised portrait grids became distinct at every detail; protected keepers remained exact. All 24 non-Otto cells then passed and carried into the latest bundle by exact object/SVG equality.

**Latest Otto face/body direction, resolved.** The user explicitly authorized Otto's face-coordinate exception: both eyes and the Nimbus-derived smile moved upward by exactly one native pixel at every detail. Nine part translations were independently verified as `(0,-1)` with shape and role unchanged, including corresponding anchor updates. Otto v1's raised face was then preserved exactly through the latest body-only v2 revision. The latest v2 has mirrored fuller arms and upturned side ends between the OG logo and approved pixel v1 references. Every eye and mouth pixel lies over body fill, and a complete row of body remains immediately below the lowest mouth pixels before the lower notch at all three details. Detail 16 preserves the stepped upward smile; the existing coarser smile simplifications are translated intact. Otto v1, cast `eedbaa262caf85d70343f65cf81c58cd38d221b1245264cdcb42135975a811a2`, manifest `e0094912bdbd88ee698ab39f14d87aa867135c1afb0c7d6989d230667f65c475`, remains superseded history.

## Independent preservation and pixel evidence

- All nine entire protected avatar objects match prior v4 exactly: Mochi, Bean, Nimbus, Brio, Penny, Sol, Echo, Faye and Puff.
- All 24 non-Otto avatar objects and 72 individual SVG hashes match reviewed R3 exactly.
- All 288 non-Otto facial layers and 216 non-Otto anchors match prior v4. Otto's 12 face-layer records and all nine anchors match the approved lifted-face v1 exactly; its nine nonempty eye/mouth parts retain the one-pixel lift relative to R3. This explicitly supersedes the former requirement that Otto's facial coordinates equal Pip/Nimbus coordinates without translation.
- All 25 palettes, original primary colors and pastel backgrounds remain exact. All 25 canonical Flat 2D SVG provenance hashes match the untouched original catalog. Bean and Ziggy retain their intended asymmetric profiles; the other sprites remain bilaterally mirrored.
- All 75 canonical SVGs reconstruct to their current JSON layers and flattened grids. Stable body, cheeks, left-eye, right-eye and mouth groups remain separate. All 143 manifest-listed artifact hashes match.
- Final source mask check: 21,452 cardinal-neighbor checks over non-rim body pixels, with zero exposed fill edges. Otto's current rim and face roles were sampled on all 18 native size/detail/surrounding sheet combinations: 744 exact-color PNG samples passed. All facial marks remain supported; exterior margin and the full rim remain intact at detail 8.
- Original Flat 2D geometry/catalog, the 68-critter atlas, frozen critter Python generator/mapping (`scripts/pixel-omni/omniicons.py`), browser pixel decoder, avatar component, action/frame geometry and motion source are byte-identical to the prior repository HEAD. This establishes the unchanged source boundary; it does not substitute a live execution test.

## Blink scope and limits

The current 36 supplied frozen 64px SVG frames were independently compared against all 25 current default sprites: 900 sprite/frame comparisons. Changes occur only inside paired-eye bounds, mirror within each avatar, and leave body, cheeks and mouth intact. All 25 avatars have sampled open and closed states. Frames 30–35 repeat frames 0–5 exactly at the supplied 12fps sampling rate, consistent with the unchanged 2.5-second cycle. Otto's supplied open/closed poses were additionally inspected at all three details, including complete disappearance of its one-cell eyes at detail 8. The smile and lower-notch clearance remain stable.

Read the unchanged motion source: default closure is `(elapsed + offset) % 2500 < 140`, using an avatar/instance seed offset. This confirms the scoped 2.5-second period and 140ms closure in source, alongside the frozen-frame evidence. No live app, browser, lifecycle or real-time GIF-playback check was run. Owner-reported focused tests/build and scene-frame invariant checks remain owner verification; this reviewer does not claim to have run them.

## Evidence artifacts

All reviewer output is confined to `outputs/pixel-omni/silhouette-v5/reviewer/`. No application source, documentation approval record, commit, push or deployment was changed by this reviewer.

| Artifact | SHA256 |
| --- | --- |
| `audit-final.py` | `d334ae99f1e90ee2ab696918657b6c26000a50773c88f201b0a24a9afdbde867` |
| `audit-final.json` | `18c16ef6b15f91d4f8a5c627f62cfa0d79a22c84c2fe6571e60ec7ac1996bbb4` |
| `audit-blink-final.py` | `261e315bd4971dcecaf618266a885b5a36e56e68b22ef076dea20d56fe99a7f9` |
| `audit-blink-final.json` | `007a6b70829c9edc36204c9a412a29416845441ff254fa47f5e733d8a7b7f5c3` |
| `audit-r3.py` | `f20d90a35f5c5503bfe1236e8b6e411831cbcfba8feb78c5d12ba584ed730786` |
| `audit-v5-r3.json` | `d2506a54c55a55e19a1111a17459a8ab7dc11c5501c517f280ac3b0c98709e6f` |
| `audit-v5.json` | `01208c6ec147df120755ec76af972d0731edfba0e02ff5649897b99c6c66ee01` |
| `audit-v5-r2.json` | `d368cd13ab6c55150c61b965b1a5f06a1082b1e831ad6803ca5bb40fbb9bf54b` |
| `audit-otto-v1.json` | `168af3d24ed4352d20fc3b265b5ed49f9e7f3a0cae59ea3e61cd39fb2287f8b4` |
| `audit-blink-otto-v1.json` | `b43e44d0184191da80fa9faf05ca41e8557438b7839260ff6e836b3ab2ba65c3` |
| `observations.json` | `2fb2ef4d0e93e7aa12836f4bd5aee5aa97f6a53d39b0a2a93332d25458fbc411` |

## Approved canonical SVG hashes

Files are relative to `outputs/pixel-omni/silhouette-v5/final-v2/`. All entries below received actual visual review directly or carried by the exact comparisons described above.

| Avatar | Detail | File | SHA256 |
| --- | --- | --- | --- |
| Otto | 16 | `starfish-16.svg` | `29da5bfdc3d47debc94f551d823a9e2d73cad4552f0aeaec5b09313f94ebbeea` |
| Otto | 12 | `starfish-12.svg` | `2271ee8adcc41e6b8042deabb608d02ac8420203d7f29b9cb41969ec77cfca8f` |
| Otto | 8 | `starfish-8.svg` | `58a68925556eafb1a5da42008d7f8d96603760dc14096d90f28438147c43b8c3` |
| Pip | 16 | `circle-16.svg` | `c5627178f018ae4de6f8c0165565c6feba4ac11c3c1cd279db7ae621e7021ce4` |
| Pip | 12 | `circle-12.svg` | `ee16c2e8552c5d4ad9b7bc3d52436446bbb3e3cb364130b0289822a156adc0ae` |
| Pip | 8 | `circle-8.svg` | `ad5327230e2687f2b55202a078862462bebcd59ad570e21d0e9f33068bb31c0a` |
| Blob | 16 | `blob-16.svg` | `927ced89365da3936828af1aa3bf454255e196fe0b786f7c039674c5f46bfcbc` |
| Blob | 12 | `blob-12.svg` | `9a82d7f6aa5ea2c2ddf6d897b7133c210e42e4b97cb7c0decf13705e640f5123` |
| Blob | 8 | `blob-8.svg` | `fbe6785d1462af0bb698980be881814cae355ce84efcb4c4a831c9aa546df41b` |
| Squircle | 16 | `squircle-16.svg` | `9879dee8e429a6a037ff10a308e12951486949074a0264d34536302a196b2b9b` |
| Squircle | 12 | `squircle-12.svg` | `afd7895dea3876b9c6e63a44832bead95170b05f52fb4c7a317534898f6d3ad5` |
| Squircle | 8 | `squircle-8.svg` | `86d260ebb65e757c054f3d21c49757abfe119951f6e417ba343b25b87b2d602b` |
| Mochi | 16 | `mochi-16.svg` | `d2ada02a92d793c743eeb927544a470789918ac3e97d609cf3051a97ba374eb0` |
| Mochi | 12 | `mochi-12.svg` | `a81d861be1f678fd4b4a4c78fcf7e79d9b9f0c47405eb2f5a26e41a35d840801` |
| Mochi | 8 | `mochi-8.svg` | `9b84f66f63f64da87a7405fe32c75d8848808956778be47d9ca6e9084228c22d` |
| Gemma | 16 | `rounded-diamond-16.svg` | `adde91215cc7f371161507f84f44ca6d934ba0143d94d6a384890f29df3abe3f` |
| Gemma | 12 | `rounded-diamond-12.svg` | `987ec967494f2c170be44dd067ffa4981166a16d7720fed7b9b96447dc7a2554` |
| Gemma | 8 | `rounded-diamond-8.svg` | `cb2f3fa9a5db1f6f0461151b2566bed997510d3fd85811099c30fb86df864c21` |
| Dewey | 16 | `teardrop-16.svg` | `4328d69861393fda8748f976ae33c8e33e977ea3e874f9b99afacb23a0fb8784` |
| Dewey | 12 | `teardrop-12.svg` | `1e0222e373523442f1bed8486cd37893a38e74e00de74922c6b2a394ebb3e602` |
| Dewey | 8 | `teardrop-8.svg` | `95ff21cc3cfece897e97d9513d3198d215ffab87f474a957e8ca595a216f3848` |
| Bean | 16 | `bean-16.svg` | `0e143460172e4b0bf19a6a66003dd1f62b6a4d2a1793581ca68db13fcb6d1ee9` |
| Bean | 12 | `bean-12.svg` | `46e29591f4666bf8a5a2623d81a7f8124cdccc8ab0617a72591afda0c6f8654b` |
| Bean | 8 | `bean-8.svg` | `62d60fe6cf4773f2b46759dd6a7763a3f112cd572599732281592d0a58a7ee8c` |
| Nimbus | 16 | `cloud-16.svg` | `362d4d799da734217d72ee9e69931bfa957bd4c065da95ba24b4c77437f2e59a` |
| Nimbus | 12 | `cloud-12.svg` | `af1fdf34fa920fbb7827c0949aab7f75e723effc8c79ae378797a9c4a6cdc8aa` |
| Nimbus | 8 | `cloud-8.svg` | `ebb1d67655a4a67a44c3df7395d13104dc7bae61e7e6a42777ca2708372aebc1` |
| Clover | 16 | `four-petal-flower-16.svg` | `9729b8a5566667e39a6c79f071420cc09bc32ea2c3b9ecd0182866d9ef94e0cc` |
| Clover | 12 | `four-petal-flower-12.svg` | `250cd4708dc82a17ec83c3705742aadf9bc16adffff165bb1cba2f2a1fe4f13d` |
| Clover | 8 | `four-petal-flower-8.svg` | `07591c7fefda250353ef640bc9ab8b6b79dffc3eded360261f2089cf9ea344a1` |
| Hugo | 16 | `soft-hexagon-16.svg` | `5858a19771d48b7d2e2f1a612fea8464fb575bbbb6d633bd9cf401b73a8836b3` |
| Hugo | 12 | `soft-hexagon-12.svg` | `0e1dabd0720ee321fe9fb29791c4c5cc3785d0818efc5f719b2a4e3c9425e57d` |
| Hugo | 8 | `soft-hexagon-8.svg` | `2a31bd62fa0e8d10157fec922a12ce0c6d206bd3a13fb1ce791753e424409ed0` |
| Orbit | 16 | `ring-16.svg` | `7ca05b72635c843cd41ff3c4c4774c9bb6960b75f1eeda6ab740ed79107923e4` |
| Orbit | 12 | `ring-12.svg` | `44e1dad7c067344784184d1ba524c0344cbb793155cb45a188c5cde6ac3f92cf` |
| Orbit | 8 | `ring-8.svg` | `0e9e96944faac0c746c0a920874ca9514a16823eb572d564633c8ab2699d91e9` |
| Tilda | 16 | `rounded-triangle-16.svg` | `d2f5e2b91088c96dcac2679278a4c72cee33d7379257b6283e55fa94aec776f0` |
| Tilda | 12 | `rounded-triangle-12.svg` | `0618cac1f9ca696ec282f6376cfb3989a0cf8a505f1b442646c48239bd1a0411` |
| Tilda | 8 | `rounded-triangle-8.svg` | `31b7a4692369901023dc8e48586a97b344479b89cc11a9dfe25c8b5e891dd98a` |
| Brio | 16 | `beveled-rectangle-16.svg` | `22d951443efa07bad4e54e989134cbdc553c1b7a20e40880c5f71cf9334ce3d6` |
| Brio | 12 | `beveled-rectangle-12.svg` | `ba8e7b87f859bf13ce7482e67026afc762480c1e6854c881ef704f89af17703e` |
| Brio | 8 | `beveled-rectangle-8.svg` | `6a454f39444eea3b89a0730a1fd6d99fb2abff6338556b4cd0ae51353e421357` |
| Felix | 16 | `tall-hexagon-16.svg` | `53cb6aa55ad4e53be64b40fc11160734389b992263206b4258a8a51aa65e4353` |
| Felix | 12 | `tall-hexagon-12.svg` | `8fea4e8ac05506739211dbbee211a0abcbc8459d6c69aed0eef05ca9f7d21193` |
| Felix | 8 | `tall-hexagon-8.svg` | `6474aac5fca6222687033c410e38c8bc248ce3c3da7504f8972e2a05d4767d2f` |
| Koda | 16 | `rounded-polygon-16.svg` | `61d0b13872339a2dcfc5378884ce2de041fad64dc11f346d47928170c680bff1` |
| Koda | 12 | `rounded-polygon-12.svg` | `43304121b83e797c5f434a90b7123eedf581c7986552d95115df1a3c029e81f0` |
| Koda | 8 | `rounded-polygon-8.svg` | `1a61ba41a95d4cd71db3908698880ab3f913ad6f128bfd35353704c1ef6d03a4` |
| Milo | 16 | `capsule-16.svg` | `938f8ed089dbdc8a4404efb6a1192c1aa4995ab1c26cbac54c5c0dca59342187` |
| Milo | 12 | `capsule-12.svg` | `c7970cf2398368cb4aa0d6001e22cfdfb481da227b44a828252187b017ef5a47` |
| Milo | 8 | `capsule-8.svg` | `1a7cdd6762f6e5c8a97f7ab9825a60107f12951dce2c9ea9dc0b89f0a2771b43` |
| Margo | 16 | `soft-ticket-16.svg` | `17ebd7e0b8a5beb28c9ab3c6a716b6639a5dabf48985f230a590c6bffa2437fa` |
| Margo | 12 | `soft-ticket-12.svg` | `59802fac494c0c4dfc5f89f98543896b5d82d006acc3c84982b31f9c442075dd` |
| Margo | 8 | `soft-ticket-8.svg` | `4ed5833352e4faaca2121fad236ba29055cc1b850a1fed28b6d42d659a59e66c` |
| Penny | 16 | `stamp-16.svg` | `573dd51e3756b7516f66b7cc4ebdf89312786775248b5648f785fcb35c6a4d8c` |
| Penny | 12 | `stamp-12.svg` | `e9333df0891af644e68662a545ac52b656ede5a88c35e4faa95fd3581852de65` |
| Penny | 8 | `stamp-8.svg` | `fe4be3349163948125971f2326aa756fa1f2167081046b8203295e5e092e3831` |
| Ziggy | 16 | `asymmetric-triangle-16.svg` | `c5bb2e004d6e2564ceb3027e44e92666d31c4870882eb5bc89da7d4b6e6c1c7e` |
| Ziggy | 12 | `asymmetric-triangle-12.svg` | `b7c141fefecc986d38e1c16e00bbf7ce41ab9d2c9e8ab18792a9ad8906eb06b7` |
| Ziggy | 8 | `asymmetric-triangle-8.svg` | `aec56459c109cc015ead678970c903b7b59570bb926f7659304e4e8f62c445a6` |
| Sol | 16 | `sun-16.svg` | `48721ae6fe987b331fd0082ddf4c72e6a3414bb1bd7cb5626cea1233feb75b29` |
| Sol | 12 | `sun-12.svg` | `6a171a559f777c3810bb3e3576e4394435814a97c4e769010cdff68891b172c1` |
| Sol | 8 | `sun-8.svg` | `8a6c7f08d47926bf6de74e5bc737c407ac903d7269454ee039d96b2203ac867c` |
| Bibi | 16 | `butterfly-16.svg` | `f4b769457367a5c1540a453063d7c4928e8cdb73b7a7c63d481e2aaa13fbe508` |
| Bibi | 12 | `butterfly-12.svg` | `29a644c6f08b6fa05291dca0ffc75a728dfe97fd145b336729b888387a4a0232` |
| Bibi | 8 | `butterfly-8.svg` | `078f6850c5d2f17fa1743f7bc9daee451730285fb61589c518c72a36a644c976` |
| Echo | 16 | `three-arm-octopus-16.svg` | `8c2c7b9d3e3ced6f29dd5dc840105e200ee4d49a0994db51747cffc5752c411e` |
| Echo | 12 | `three-arm-octopus-12.svg` | `7b135c4a5e0d66b4f5ace7a6666ef8ce2a316aa07faba9ea2fe97399c8d738aa` |
| Echo | 8 | `three-arm-octopus-8.svg` | `2023aaece3e7296591059eb1d3755cb1f71dcbb9fe4992f695c5cce0f0f04946` |
| Faye | 16 | `fan-16.svg` | `cfacbe261b97f327f7f68cd1715f1cb69ca65f54daaf014d0e2a4d8d19921706` |
| Faye | 12 | `fan-12.svg` | `5a9204bd9a06be75fddf4d93b21ac0e19deadd14059aff3d4433d8907eac50b0` |
| Faye | 8 | `fan-8.svg` | `24ab34ede186c243b3b3d62e632ccd66049ccef083d4681fadacf23573a99a23` |
| Puff | 16 | `wavy-cushion-16.svg` | `d6c4246de75e6f1f34da70f181d80a0f257f5ac82800853d628214045a45e3de` |
| Puff | 12 | `wavy-cushion-12.svg` | `5a1473d5f0275d7054563872604b94d69c330321f237a4a0ee5c1667c3cb11ee` |
| Puff | 8 | `wavy-cushion-8.svg` | `816df5884c6a0b72459b45f75077c37d12548e9409e34f9fac9bd573ac78e701` |

**Final static illustration gate: satisfied for the exact FINAL-V2 manifest and cast identified above. All 25 per-cell verdicts are PASS; no localized artwork blocker remains.** Delivery and owner runtime checks stay with the main session.
