import { createElement, useEffect, useState } from 'react';

const themes = {
  light: { ink: '#202020', surface: '#f7f7f7', strokeWidth: 1.8 },
  dark: { ink: '#efeeeb', surface: '#1c1c1c', strokeWidth: 1 },
};

/** Public wrapper; source geometry and motion stay owned by the canonical scenes. */
export function createIllustration({ id, Artwork, artworkScale = 1, loadMotion }) {
  let motionPromise;
  function Illustration({
    animated = false, size = 320, theme = 'light', ink, accent, surface, strokeWidth,
    backdrop = true, paused = false, replayKey = 0, onReducedMotion, onAnimationError,
    className, style, children: _children, ...svgProps
  }) {
    const [Motion, setMotion] = useState(null);
    useEffect(() => {
      if (!animated || !loadMotion) return;
      let active = true;
      motionPromise ??= loadMotion().catch(error => { motionPromise = undefined; throw error; });
      motionPromise.then(module => {
        if (active) setMotion(() => module.default);
      }, error => { if (active) onAnimationError?.(error); });
      return () => { active = false; };
    }, [animated, onAnimationError]);

    const palette = themes[theme] || themes.light;
    const colors = {
      ink: ink ?? `var(--omnitar-illustration-ink, ${palette.ink})`,
      accent: accent ?? 'var(--omnitar-illustration-accent, #38a1ff)',
      surface: surface ?? `var(--omnitar-illustration-surface, ${palette.surface})`,
      strokeWidth: strokeWidth ?? `var(--omnitar-illustration-stroke-width, ${palette.strokeWidth})`,
    };
    const artworkProps = {
      ...svgProps, ...colors, size: '100%',
      style: { display: 'block', flexShrink: 0, width: `${artworkScale * 100}%`, height: 'auto' },
    };
    const running = Boolean(animated && Motion);
    return <span
      className={['omnitar-illustration', className].filter(Boolean).join(' ')}
      data-omnitar-illustration={id}
      data-animated={running ? 'true' : 'false'}
      style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        verticalAlign: 'middle', overflow: 'hidden', width: size, aspectRatio: '1 / 1',
        flexShrink: 0, ...style }}
    >
      {running
        ? createElement(Motion, { ...artworkProps, backdrop, paused, replayKey, onReducedMotion })
        : createElement(Artwork, { ...artworkProps, backdrop })}
    </span>;
  }
  Illustration.displayName = Artwork.name;
  return Illustration;
}
