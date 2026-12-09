// Tabang brand ("tabang" = tulong in Bikol): blue tile, white "T" whose stem
// flows into a sun-yellow check mark ("kwalipikado ka"). Keep in sync with public/favicon.svg.
export const BrandMark = ({ className = 'w-8 h-8', title }) => (
  <svg viewBox="0 0 64 64" className={className} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true}>
    {title && <title>{title}</title>}
    <rect width="64" height="64" rx="15" fill="#1B72B5" />
    <g fill="none" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 18H41" stroke="#FFFFFF" />
      <path d="M29 18V40" stroke="#FFFFFF" />
      <path d="M29 40L34 45.5L48 27" stroke="#F2AE2E" />
    </g>
  </svg>
);

// Mark + wordmark. `tagline` adds the small "Gabay sa mga benepisyo" line.
const BrandLogo = ({ markClassName = 'w-8 h-8', tagline = false, light = false, className = '' }) => (
  <span className={`inline-flex items-center gap-3 ${className}`}>
    <BrandMark className={markClassName} />
    <span className="leading-none">
      <span className={`block font-bold tracking-tight text-lg ${light ? 'text-white' : 'text-foreground'}`}>Tabang</span>
      {tagline && <span className={`block text-xs mt-1 ${light ? 'text-white/70' : 'text-muted'}`}>Gabay sa mga benepisyo</span>}
    </span>
  </span>
);

export default BrandLogo;
