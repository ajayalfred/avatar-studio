# Object ordering and masking

Depth is a drawing requirement. The viewer should never see a rear object's outline or detail through an opaque foreground object. This applies to surface-colored objects as much as to solid ink or accent shapes.

## Build each object as a complete layer

Sketch which objects cover which other objects before adding detail. Draw in that order, rear to front. Each object's layer contains its opaque silhouette, its clipped interior details, and its visible contour. Finish the rear layer before starting the next foreground layer. Do not draw all fills first and all outlines last: late rear outlines would cross foreground objects again.

- Give every solid occluder a **closed, complete silhouette**. Open paths for the top and two sides of a box do not make a reliable opaque box; their implicit fill closures can leave triangular gaps.
- Use `--illustration-surface` for a page-colored object. Use `none` for an actual hole or unpainted contour. Surface-colored masking must follow the host background in both themes.
- Draw edge lines and seams separately with `fill="none"`. Do not let an open line path inherit an opaque fill, which creates accidental triangles.
- Clip details to their owning face when they could leave its boundary. A seam, window, sleeve fold, page line, or workflow mark cannot spill onto a neighboring face just because both objects share a parent group.
- Keep an object and its child details together. A belt line belongs to the belt layer, before the parcel layer. Shelf seams belong behind the files and folders. Board lines belong behind the person's hand and body. Workflow routes belong behind the step cards.
- Prefer opaque SVG geometry and `clipPath` for simple overlaps. Use an explicit mask only for a composition that needs it; mask luminance values are compositing controls, not decorative pigments. IDs and references must be unique per React instance and resolve inside that SVG. Extend the simple validator intentionally if introducing masks.
- Apply a transform to the complete object, including its silhouette and details. Preserve the scene's chosen artistic angle when fixing depth.

## Check what is actually visible

Inspect light/dark PNGs at the minimum requested size and an enlarged size. List the important intersections and check each one, not only the overall silhouette. For the factory parcel, the conveyor must disappear behind **both** box faces; the top being opaque is insufficient. For a folder over a shelf, every shelf edge stops at the folder, including rear corners and feet it covers.

Add a targeted raster check at an interior point where rear geometry would show through without the foreground silhouette. Expect the foreground pigment or surface there in both themes. Use a second check beside the silhouette when needed to confirm that a real opening or visible rear edge has survived. A test that only finds a `clipPath` or checks DOM order does not establish correct visible depth.

Clipping an object's own details is separate from hiding other objects. Use both where necessary. Avoid broad strips or giant background patches that erase unrelated contours. A real transparent export retains empty canvas transparency while opaque surface-colored objects retain the chosen export surface.
