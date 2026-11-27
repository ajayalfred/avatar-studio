import React, { useId } from 'react';

/** Inline SVG frame. Omitted palette props inherit the host's CSS variables. */
export function InkIllustration({
  children,
  title = 'Illustration',
  description,
  size = 400,
  ink,
  accent,
  surface,
  strokeWidth,
  decorative = false,
  viewBox = '0 0 400 400',
  style,
  ...svgProps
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
      {...svgProps}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      width={size}
      height={size}
      fill="none"
      color="var(--illustration-ink, #191919)"
      stroke="currentColor"
      strokeWidth="var(--illustration-stroke-width, 2.0)"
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
      {children}
    </svg>
  );
}

/** Closed foreground silhouette plus clipped details; keep it after rear objects. */
export function InkObject({ name, outline, fill = 'var(--illustration-surface, #ffffff)', stroke = 'currentColor', children, ...props }) {
  const clipId = `${useId()}-surface`;
  return (
    <g data-occluder={name} {...props}>
      <defs><clipPath id={clipId}><path d={outline} /></clipPath></defs>
      <path data-occlusion-surface="" d={outline} fill={fill} stroke="none" />
      {children && <g clipPath={`url(#${clipId})`} fill="none">{children}</g>}
      {stroke !== 'none' && <path d={outline} fill="none" stroke={stroke} />}
    </g>
  );
}
