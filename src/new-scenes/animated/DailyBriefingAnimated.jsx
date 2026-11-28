import { useEffect, useId, useLayoutEffect, useRef } from 'react';
import { ACCENT, SURFACE, InkIllustration, InkObject } from '../illustrations/InkIllustration.jsx';
import { createBriefingController } from './briefing-controller.js';

// The retained Daily Briefing drawing, separated into semantic motion layers.
// Its finished geometry is checked against the original, rather than redrawn.
const BACKDROP = 'M205.2 334.3C172.8 333.9 123.6 323.6 100.0 306.5C76.4 289.4 68.2 255.9 63.6 231.5C59.0 207.1 60.4 182.9 72.6 160.0C84.8 137.0 107.8 101.0 136.7 93.7C165.5 86.5 212.5 108.7 245.5 116.3C278.5 123.9 315.2 120.9 334.7 139.6C354.2 158.2 369.1 200.0 362.5 228.2C355.8 256.4 321.2 291.0 294.9 308.6C268.7 326.3 237.7 334.6 205.2 334.3Z';
const Line = ({ part, length, ...props }) => <path data-briefing-line={part} data-length={length} {...props} />;

export function DailyBriefingArtwork(props) {
  const id = useId();
  const clip = name => `url(#${id}-${name})`;
  return (
    <InkIllustration scene="daily-briefing-animated" title="Daily Briefing — ready before you arrive" description="The morning backdrop opens, the workstation draws itself, and a briefing unrolls. Three items complete in order. Warm coffee steam and a quiet sunrise keep the finished scene alive." {...props}>
      <defs>
        <radialGradient id={`${id}-backdrop`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={ACCENT} stopOpacity="0.02" />
          <stop offset="55%" stopColor={ACCENT} stopOpacity="0.05" />
          <stop offset="100%" stopColor={ACCENT} stopOpacity="0.12" />
        </radialGradient>
        <clipPath id={`${id}-sun`}><rect x="89" y="104" width="110" height="56" /></clipPath>
        <clipPath id={`${id}-desk`}><rect data-briefing-reveal="desk" x="44" y="237" width="326" height="105" /></clipPath>
        <clipPath id={`${id}-laptop`}><rect data-briefing-reveal="laptop" x="160" y="151" width="166" height="124" /></clipPath>
        <clipPath id={`${id}-paper`}><rect data-briefing-reveal="paper" x="76" y="201" width="114" height="121" /></clipPath>
        <clipPath id={`${id}-coffee`}><rect data-briefing-reveal="coffee" x="320" y="222" width="69" height="58" /></clipPath>
      </defs>
      <g data-briefing-part="backdrop">
        <path data-scene-backdrop="" d={BACKDROP} transform="translate(200 214) scale(1.188) translate(-200 -214)" fill={`url(#${id}-backdrop)`} stroke="none" />
      </g>
      <Line part="window" length="423" d="M68 205V82q76-12 151 0v98" />
      <Line part="sill" length="151" d="M68 160h151" />
      <g clipPath={clip('sun')}><path data-briefing-part="sun" d="M91 159a53 53 0 0 1 106 0Z" fill={SURFACE} /></g>
      <g data-briefing-part="rays">
        <Line part="ray-1" length="16.1" d="m143 86-1-16" />
        <Line part="ray-2" length="16.3" d="m102 103-11-12" />
        <Line part="ray-3" length="16.3" d="m183 104 12-11" />
      </g>
      <Line part="leg-1" length="48.2" d="M77 278l-4 48" />
      <Line part="leg-2" length="40.1" d="m312 285 3 40" />
      <g clipPath={clip('desk')}>
        <InkObject name="briefing-desk" outline="M51 274 113 240 365 268 290 297Z" />
      </g>
      <g clipPath={clip('laptop')}>
        <g data-briefing-part="laptop">
          <InkObject name="briefing-laptop" outline="m169 169 133-12q9-1 10 9l5 94-135 12Z">
            <path d="m182 183 117-11 4 74-117 11Z" fill="currentColor" stroke="none" />
            <Line part="screen-check" length="39" d="m206 203 8 8 15-19" stroke={SURFACE} />
            <Line part="screen-line-1" length="42.2" d="m238 199 42-4" stroke={SURFACE} />
            <Line part="screen-line-2" length="70.3" d="m209 227 70-6" stroke={SURFACE} />
            <path data-briefing-part="cursor" d="m285 215 .4 10" stroke={SURFACE} visibility="hidden" />
          </InkObject>
        </g>
      </g>
      <g data-briefing-part="keyboard">
        <path d="m182 272-35 12 142 15 28-39Z" fill={SURFACE} />
        <Line part="keys" length="183" d="m195 275 85-8-18 12-78 7" />
      </g>
      <g clipPath={clip('paper')}>
        <g data-briefing-part="paper">
          <InkObject name="morning-brief" outline="M86 205q42 10 87 1l-6 65q-2 27 18 47l-91-5q-17-20-14-43Z" fill={ACCENT} stroke="none">
            <Line part="check-1" length="31.2" d="m99 228 8 8 13-15" />
            <Line part="item-1" length="24" d="m129 230 24-1" />
            <Line part="check-2" length="31.2" d="m98 257 8 8 13-15" />
            <Line part="item-2" length="23" d="m128 258 23-1" />
            <Line part="check-3" length="31.3" d="m95 286 9 8 12-15" />
            <Line part="item-3" length="21" d="m126 287 21 1" />
          </InkObject>
        </g>
      </g>
      <g clipPath={clip('coffee')}>
        <g data-briefing-part="coffee">
          <ellipse cx="344" cy="274" rx="21" ry="4" fill={SURFACE} />
          <path d="M348 240c24-12 43 14 13 18" />
          <InkObject name="coffee-cup" outline="m329 230 29 1-3 34q-14 14-27-1Z">
            <path d="M329 233q14 8 29 0" />
          </InkObject>
        </g>
      </g>
      {[0, 1, 2].map(index => <path key={index} data-briefing-steam={index} d="m343 218q-7-8 0-16" visibility={index ? 'hidden' : undefined} />)}
      <Line part="ground-1" length="30" d="m291 331 30 1" />
      <Line part="ground-2" length="58" d="M85 341h58" />
    </InkIllustration>
  );
}

export function DailyBriefingAnimated({ paused = false, replayToken = 0, onReducedMotion }) {
  const host = useRef(null);
  const controller = useRef(null);
  useLayoutEffect(() => {
    controller.current = createBriefingController(host.current, { onReducedMotion });
    return () => { controller.current.destroy(); controller.current = null; };
  }, [onReducedMotion]);
  useEffect(() => { controller.current?.setPaused(paused); }, [paused]);
  useEffect(() => { controller.current?.replay(); }, [replayToken]);
  return <div ref={host} className="new-scenes-motion-artwork"><DailyBriefingArtwork /></div>;
}
