const positions = { left: 'calc(50% - 16px)', center: '50%', right: 'calc(50% + 16px)' };
const badgePalettes = { light: ['#fff', '#000'], dark: ['#343434', '#f7f7f7'] };

export function PixelRoleBadge({ badge, position = 'right', color = 'light', theme = 'light', lead = false }) {
  if (!badge?.initials) return null;
  const light = color === 'light';
  const darkMode = theme === 'dark';
  const palette = badgePalettes[color];
  const fill = palette[Number(darkMode)];
  const text = palette[Number(!darkMode)];
  const border = light ? 'var(--line-color, ' + (darkMode ? '#414141' : '#ddd') + ')'
    : 'var(--page-bg, ' + (darkMode ? '#1c1c1c' : '#fff') + ')';
  const count = badge.initials.length + Number(lead);
  return <span className="pixel-omni-role-initials" data-position={position} data-initial-count={count}
    aria-hidden="true" title={badge.label} style={{
      position: 'absolute', left: positions[position], bottom: 'clamp(-2px, calc(15% - 9px), 16px)',
      transform: position === 'center' ? 'translate(-50%, 12px)' : 'translateX(-50%)',
      width: 'max-content', padding: '3px 6px', borderRadius: '999px',
      background: fill, color: text, boxShadow: '0 0 0 1px ' + border,
      font: '600 11px/1 system-ui, sans-serif', letterSpacing: count === 2 ? '.075em' : undefined,
    }}>
    {lead && <span className="pixel-omni-role-prefix" style={{ fontSize: '.85em', lineHeight: 0 }}>★</span>}
    {badge.initials}
  </span>;
}
