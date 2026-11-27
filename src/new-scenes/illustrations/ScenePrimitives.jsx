import { ACCENT, SURFACE, InkObject } from './InkIllustration.jsx';

/** A closed carton with shared projected corners on every face. */
export function Parcel({ x, y, scale = 1, name, accent = false, ribbon = false, label = false }) {
  const p = (dx, dy) => `${x + dx * scale} ${y + dy * scale}`;
  const polygon = points => `M${points.map(([dx, dy]) => p(dx, dy)).join('L')}Z`;
  return (
    <InkObject name={name} outline={polygon([[0, 0], [40, -24], [88, -11], [88, 37], [48, 61], [0, 48]])}>
      {accent && <path d={polygon([[0, 0], [48, 13], [48, 61], [0, 48]])} fill={ACCENT} stroke="none" />}
      {ribbon && <path d={polygon([[16.8, 4.55], [56.8, -19.45], [66.4, -16.85], [26.4, 7.15], [26.4, 55.15], [16.8, 52.55]])} fill={accent ? SURFACE : ACCENT} stroke="none" />}
      <path d={`M${p(0, 0)}L${p(48, 13)}L${p(88, -11)}M${p(48, 13)}L${p(48, 61)}`} />
      {label && <><path d={polygon([[56, 19], [80, 5], [80, 23], [56, 37]])} fill={SURFACE} /><path d={`M${p(61, 22)}L${p(66, 27)}L${p(76, 12)}`} /></>}
    </InkObject>
  );
}
