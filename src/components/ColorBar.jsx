import { ACCENTS } from '../theme/palette';

// Four short colour segments: the Tabang accent stripe.
const ColorBar = ({ segment = 'w-3', height = 'h-[3px]', className = '' }) => (
  <span className={`inline-flex gap-[3px] ${className}`} aria-hidden>
    {ACCENTS.map((c) => (
      <span key={c} className={`${segment} ${height} rounded-full`} style={{ backgroundColor: c }} />
    ))}
  </span>
);

export default ColorBar;
