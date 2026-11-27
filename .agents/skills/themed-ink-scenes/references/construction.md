# Believable construction with artistic freedom

Keep expressive composition, unusual camera angles, gesture, selective detail, curved lines, and playful narrative scale. Preserve physical and anatomical relationships underneath that freedom. These checks improve legibility; they do not require photorealistic anatomy, engineering detail, a universal camera, or a rigid drawing template.

## Human figures

Block the head, neck, ribcage, pelvis, shoulder joints, elbows, wrists, knees, and feet before drawing clothing. Check the pose as a simple joint chain, then draw a continuous silhouette around it. Clothes drape over the anatomy; a sleeve crease cannot substitute for an attached shoulder or forearm.

- The neck joins the torso between the shoulders. A shoulder slopes smoothly from the base of the neck toward the upper arm; avoid a notch, spike, extra joint, or disconnected sleeve at that transition.
- Each arm has one upper arm and one forearm, joined at the elbow, ending in a connected wrist and hand. Check plausible relative lengths and bending direction in the chosen perspective. Avoid a second elbow made by a clothing fold.
- For a bent arm, locate shoulder, elbow, and wrist explicitly. Draw its rear silhouette first when a torso or sleeve covers the attachment, then let the clothing mask the construction seam.
- Hands contact the objects they hold. Simplify fingers deliberately without producing extra fingers, detached palms, or a wrist emerging from the wrong part of a sleeve.
- Hips connect to thighs and knees; feet support the pose. Editorial head proportions and expressive gestures are allowed while joint placement remains coherent.

Inspect the whole figure and an enlarged crop of each neck/shoulder, bent arm, hand contact, and leg junction. Source validation cannot prove anatomical quality. Adjust the silhouette instead of hiding a broken joint behind an arbitrary prop.

## Containers and occupied space

Choose what the container physically is before decorating it: an open tray, a closed carton, a folder with a pocket, or a shelf. Build the opening, outer walls, inner walls, bottom, and any lid from the same object and viewpoint.

- Opposite edges of a rectangular container agree on perspective. A projected box's shared corners and vertical edges connect; a rounded or tapered wall follows the same underlying volume.
- Inner walls have believable thickness. Their floor edges meet one recessed floor at a consistent depth. A continuous rim belongs to the opening; do not accidentally draw a floating sheet, lid, or extra diagonal face across an empty cavity.
- Decide whether it is empty or occupied. An empty inbox contains no paper-like polygon or ambiguous folded flap. If showing contents, place them inside the cavity, below or deliberately above the rim, and let the near wall hide their lower parts.
- A thumb cut-out removes material from the wall. It is not a loose outline drawn across an unbroken top edge. Omit a notch when it makes the object harder to read.
- Use the front wall and near rim as foreground occluders. Rear/floor lines terminate at them. Clip interior geometry to the actual opening, preserving its negative space.
- For a cabinet, align shelf openings, supports, floor boards, and stored items with the cabinet's volume. For a folder, connect the pocket to its back and let the front cover hide lower page edges.

Use a small shared geometric model when several faces must agree, then apply deliberate curvature or softened contours without breaking its volume. In this project, `tray-geometry.js` derives all tray faces from one projection, thickness, and floor height. A passing geometry test supports consistency; inspect the rendered opening to ensure it still reads as a real container.

## Final pass

Review anatomy and containers alongside object ordering, fill-only accents, theme behavior, and final-size readability. Keep artistic freedom in every choice that survives those checks. Regenerate the SVG and PNG exports from the corrected React geometry rather than patching an export independently.

## Mechanisms must explain their action

The first independent review of the expanded catalog found six drawings with recognizable objects but unclear physical relationships. Check the action as well as the silhouette:

- A gripper visibly contacts opposing faces of its held part. A measuring tool's jaws touch the surfaces being measured. Action dashes cannot replace contact.
- A connected cable has one traceable route through two fitted connector bodies; inserted pins are concealed. Avoid an unrelated bypass cable beside a floating plug.
- A roll or dispenser rests on a stable support on the actual table plane. Its free band meets the applied stripe with consistent width and direction. Derive that junction from shared coordinates.
- Table supports begin at the underside, rather than near it. Keep ground marks away from supports when they would create accidental crosses.
- Sorting needs visibly different categories on both mixed inputs and separated outputs. Papers meet real slots and attached trays; a detached checked sheet reads as printing rather than sorting.
- A report chart stays wholly inside the paper face, above a common baseline with a visible surrounding margin. Clipped bars at a curling edge can resemble shredded paper.

These are task-specific checks when depicting those actions, not reasons to add mechanical detail to every scene. Preserve meaningful playful shapes and unusual viewpoints; redraw a misleading relationship rather than replacing the whole illustration with technical drafting.
