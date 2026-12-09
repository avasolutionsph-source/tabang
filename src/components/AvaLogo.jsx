// AVA Solutions wordmark drawn in SVG (crisp at any size, no image file).
// Λ V Λ in rounded strokes, "SOLUTIONS" underneath with the green "IO".
const TONES = {
  ink: { mark: '#17191C', word: '#17191C' },
  white: { mark: '#FFFFFF', word: '#FFFFFF' },
  muted: { mark: '#6E7178', word: '#6E7178' },
};
const GREEN = '#6DBE45';

const AvaLogo = ({ tone = 'ink', className = 'h-8 w-auto', title = 'AVA Solutions PH' }) => {
  const c = TONES[tone] || TONES.ink;
  return (
    <svg viewBox="0 0 112 58" className={className} role="img" aria-label={title} xmlns="http://www.w3.org/2000/svg">
      <title>{title}</title>
      <g fill="none" stroke={c.mark} strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="6,35 20,5 34,35" />
        <polyline points="42,5 56,35 70,5" />
        <polyline points="78,35 92,5 106,35" />
      </g>
      <text
        x="56"
        y="55"
        textAnchor="middle"
        fontFamily="Inter, 'Segoe UI', Arial, sans-serif"
        fontSize="12"
        fontWeight="700"
        letterSpacing="2.2"
        fill={c.word}
      >
        SOLUT<tspan fill={GREEN}>IO</tspan>NS
      </text>
    </svg>
  );
};

export default AvaLogo;
