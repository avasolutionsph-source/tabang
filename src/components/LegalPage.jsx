import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import BrandLogo from './BrandLogo';

export const EFFECTIVE = '9 Disyembre 2026';
export const AVA_URL = 'https://www.facebook.com/avasolutionsph';

export const H = ({ children }) => <h2 className="mt-9 mb-2 text-lg font-semibold tracking-tight">{children}</h2>;
export const P = ({ children }) => <p className="mt-2 text-[15px] leading-relaxed text-foreground/85">{children}</p>;
export const UL = ({ children }) => <ul className="mt-2 space-y-1.5 list-disc pl-5 text-[15px] leading-relaxed text-foreground/85">{children}</ul>;
export const A = ({ href, children }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary-600 underline underline-offset-2">
    {children}
  </a>
);

const LegalPage = ({ title, docTitle, children }) => {
  useEffect(() => {
    document.title = `${docTitle} · Tabang`;
    window.scrollTo(0, 0);
  }, [docTitle]);

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-line">
        <div className="max-w-3xl mx-auto px-5 py-4 flex items-center justify-between gap-3">
          <Link to="/"><BrandLogo /></Link>
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-primary-600">
            <ArrowLeft className="w-4 h-4" /> Home
          </Link>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-5 py-8 pb-16">
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm text-muted">Epektibo simula {EFFECTIVE}</p>
        {children}
        <nav className="mt-12 pt-6 border-t border-line flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <Link to="/privacy" className="text-primary-600 hover:underline">Patakaran sa Privacy</Link>
          <Link to="/terms" className="text-primary-600 hover:underline">Mga Tuntunin ng Paggamit</Link>
          <Link to="/" className="text-muted hover:underline">Bumalik sa Tabang</Link>
        </nav>
      </main>
    </div>
  );
};

export default LegalPage;
