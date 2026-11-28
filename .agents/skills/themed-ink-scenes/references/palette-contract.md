# Editable two-pigment output

## Roles

| Role | SVG expression | Purpose |
| --- | --- | --- |
| Ink | `currentColor`, with root `color="var(--illustration-ink, #191919)"` | Main contours and selected solid anchors. Can reverse in dark mode. |
| Accent | `var(--illustration-accent, #38a1ff)` | One configurable foreground hue, used **only for fills**, never for strokes or outlines. |
| Surface | `var(--illustration-surface, #ffffff)` | Host substrate and opaque occlusion, never an extra decorative pigment. |
| Unpainted | `none` | Open areas, outlines, and genuine transparency. |

Exactly two **drawing pigments** does not mean a PNG will contain exactly two RGB values. Antialiasing blends edges with the substrate. Surface-colored cut-outs and transparent canvas are separate from ink/accent decisions.

Use role expressions while authoring. No literal black/blue/white paint on individual paths. Keep defaults only inside the shared variable fallbacks. Do not add gradients, filters, shadows, opacity-based tint ramps, or another accent hue unless the user explicitly changes the style contract.

All contours, connectors, arrows, checks, trails, and conveyor edges use ink. Surface-colored strokes can make negative cuts inside a solid mass. Never bind `color` or `stroke` to the accent token, including on a parent group. The validator rejects explicit accent strokes.

## Stroke weight

Use `--illustration-stroke-width` for the base stroke (1.8 at a 400-unit canvas in light mode, 1.0 in dark mode). Allow those values to be adjusted independently. Relative emphasis uses `calc(var(--illustration-stroke-width, 2.0) * RATIOpx)` so a weight change reaches every stroke. Filled silhouettes and the compositing geometry stay fixed. `render-previews.mjs` accepts `--light-stroke-width` and `--dark-stroke-width`; the resolver materializes both the variable and these proportional expressions for local raster output.

## App integration

```css
.illustration {
  --illustration-ink: #191919;
  --illustration-accent: var(--app-accent, #38a1ff);
  --illustration-surface: var(--page-bg, #ffffff);
}
html[data-theme="dark"] .illustration {
  --illustration-ink: #efeeeb;
}
```

Change accent independently of theme; use a different dark-theme accent if the app needs it. Check the actual host surface and nearby UI. Keep semantic warnings or status colors out of unrelated decoration.

Inline SVG and React inherit these variables. SVG used as `<img src="...">` has its own document and does not inherit host CSS variables; use an inline component or materialize a palette for that exported file. PNG colors are fixed at export time.

## Geometry and accessibility

The canonical geometry must stay editable. Prefer semantic groups such as `subject`, `prop`, `accent`, and `context` where they help editing. No linked raster images, traced pixel mosaics, or enormous lists of tiny rectangles. Curves should describe forms.

Treat every solid foreground object as an opaque, closed silhouette, even if it has no decorative fill. Layer complete objects rear to front and clip each object's details to its own surface. Follow [occlusion.md](occlusion.md); paint-role validation alone cannot catch a rear edge showing through a box face.

React uses stable paths and per-instance title/description IDs. Paint and size changes retain the geometry. Start from `assets/InkIllustration.jsx`; give meaningful output a title, or set `decorative` when an adjacent accessible label already explains it.

If a standalone SVG contains masks or clips, keep references internal and unique. Preserve the mask's own luminance colors when adapting a source; they are compositing controls rather than drawing pigments. The supplied simple validator deliberately excludes masks and gradients, so use clean overlapping surfaces when practical, or extend validation intentionally for a justified compositing case.

## Preview contract

Deliver `.svg`, an editable React scene, and PNG previews in light/dark mode. Recolor the accent to a second hue at least once during verification. A successful color change alters only the intended accent geometry, not the ink or substrate. Never alter shape geometry merely to implement theme switching.

`render-previews.mjs` resolves the three variables explicitly before rasterization. Its palette JSON accompanies the PNGs. Match the host surface in exported previews; a white export is not evidence of correct dark-mode occlusion.

## Shared backdrop exception

Every current gallery illustration and every new scene uses one `data-scene-backdrop` blob behind all scene objects. Fill it with its own per-instance `radialGradient` tagged `data-scene-backdrop-gradient`, with accent stop colors at 2% opacity in the center, 5% at the 55% stop, and 12% at the edge. This is the only gradient/transparency exception; keep foreground ink/accent/surface objects opaque. Gradients cannot paint strokes or other objects. Keep each blob silhouette deterministic per scene and scale it to 118.8% about its center. Foreground scene scale stays independent. PNG exports resolve the accent and composite the gradient against the selected theme surface.
