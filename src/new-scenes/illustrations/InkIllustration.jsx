import { useId } from 'react';
import { sceneBackdrop } from './backdrop.js';

/** Inline, editable scene frame. Palette props override inherited host tokens. */
export function InkIllustration({
  children, title, description, scene, size = 400,
  ink, accent, surface, strokeWidth, backdrop = false, decorative = false, style, ...props
}) {
  const instanceId = useId();
  const titleId = `${instanceId}-title`;
  const descriptionId = `${instanceId}-description`;
  const palette = { ...style };
  if (ink != null) palette['--illustration-ink'] = ink;
  if (accent != null) palette['--illustration-accent'] = accent;
  if (surface != null) palette['--illustration-surface'] = surface;
  if (strokeWidth != null) palette['--illustration-stroke-width'] = strokeWidth;
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      className="ink-illustration"
      data-ink-scene={scene}
      viewBox="0 0 400 400"
      width={size}
      height={size}
      fill="none"
      color="var(--illustration-ink, #191919)"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={palette}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      aria-labelledby={decorative ? undefined : titleId}
      aria-describedby={!decorative && description ? descriptionId : undefined}
      focusable="false"
    >
      {!decorative && <title id={titleId}>{title}</title>}
      {!decorative && description && <desc id={descriptionId}>{description}</desc>}
      {backdrop ? <g stroke="currentColor" strokeWidth="var(--illustration-stroke-width, 2.0)">
        <defs>
          <radialGradient id={`${instanceId}-backdrop`} data-scene-backdrop-gradient="" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={ACCENT} stopOpacity="0.02" />
            <stop offset="55%" stopColor={ACCENT} stopOpacity="0.05" />
            <stop offset="100%" stopColor={ACCENT} stopOpacity="0.12" />
          </radialGradient>
        </defs>
        <path data-scene-backdrop="" d={sceneBackdrop(scene)} transform="translate(200 214) scale(1.188) translate(-200 -214)" fill={`url(#${instanceId}-backdrop)`} stroke="none" />
        {children}
      </g> : <g stroke="currentColor" strokeWidth="var(--illustration-stroke-width, 2.0)">{children}</g>}
    </svg>
  );
}

export const ACCENT = 'var(--illustration-accent, #38a1ff)';
export const SURFACE = 'var(--illustration-surface, #ffffff)';

/** Preserve relative emphasis while the global stroke weight changes. */
export const strokeWeight = original => `calc(var(--illustration-stroke-width, 2.0) * ${original / 2.2}px)`;

/** A whole opaque object, with its own clipped details and a final clean outline. */
export function InkObject({ name, outline, fill = SURFACE, stroke = 'currentColor', fillRule, children, ...props }) {
  const clipId = `${useId()}-surface`;
  return (
    <g data-occluder={name} {...props}>
      <defs><clipPath id={clipId}><path d={outline} fillRule={fillRule} clipRule={fillRule} /></clipPath></defs>
      <path data-occlusion-surface="" d={outline} fill={fill} fillRule={fillRule} stroke="none" />
      {children && <g clipPath={`url(#${clipId})`} fill="none">{children}</g>}
      {stroke !== 'none' && <path d={outline} fill="none" stroke={stroke} />}
    </g>
  );
}
