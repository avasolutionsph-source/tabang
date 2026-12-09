import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import benefitsData from '../data/benefits.json';
import { CheckCircle, FileText, AlertCircle, ExternalLink, ArrowLeft, Users, Heart, Banknote, GraduationCap, Briefcase, Shield, ChevronRight } from 'lucide-react';
import { safeHttpsUrl } from '../utils/safeUrl';

// Accent (theme primary-500)
const ORANGE = '#1B72B5';

// Icon mapping for categories
const categoryIcons = {
  'health': Heart,
  'education': GraduationCap,
  'livelihood': Briefcase,
  'financial': Banknote,
  'social': Users,
  'protection': Shield,
};

const MONTHS = ['Enero', 'Pebrero', 'Marso', 'Abril', 'Mayo', 'Hunyo', 'Hulyo', 'Agosto', 'Setyembre', 'Oktubre', 'Nobyembre', 'Disyembre'];

// "2026-12" -> "Disyembre 2026"
const formatVerified = (ym) => {
  const [y, m] = String(ym).split('-');
  return MONTHS[Number(m) - 1] ? `${MONTHS[Number(m) - 1]} ${y}` : ym;
};

const hostOf = (url) => {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www2?\./, '');
    const last = decodeURIComponent(u.pathname.split('/').filter(Boolean).pop() || '')
      .replace(/\.(pdf|html?|aspx)$/i, '')
      .replace(/[-_]+/g, ' ');
    return last ? `${host} › ${last.length > 48 ? `${last.slice(0, 48)}…` : last}` : host;
  } catch {
    return url;
  }
};

const BenefitDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { eligibleBenefits } = useApp();

  const benefit = benefitsData.benefits.find(b => b.id === id);
  const isEligible = eligibleBenefits.some(e => e.id === id);

  if (!benefit) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-500 mb-4">Benefit not found</p>
          <button
            onClick={() => navigate('/check')}
            className="px-6 py-3 bg-primary-500 text-white rounded-xl font-semibold"
          >
            Bumalik sa Checker
          </button>
        </div>
      </div>
    );
  }

  const CategoryIcon = categoryIcons[benefit.category] || Heart;

  return (
    <div className="min-h-screen bg-surface pb-32">
      {/* Header */}
      <div className="bg-white border-b border-line">
        <div className="max-w-2xl mx-auto px-5 pt-8 pb-7">
          <button
            onClick={() => navigate('/check')}
            className="flex items-center gap-1 text-muted hover:text-foreground text-sm mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Bumalik
          </button>

          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="px-2.5 py-1 rounded-full border border-line text-xs font-medium text-foreground-secondary">
              {benefit.agency}
            </span>
            {isEligible && (
              <span className="px-2.5 py-1 rounded-full bg-primary-50 text-primary-700 text-xs font-semibold flex items-center gap-1">
                <CheckCircle className="w-3 h-3" />
                Kwalipikado ka
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight">{benefit.name}</h1>
          <p className="mt-3 text-muted leading-relaxed">{benefit.description}</p>

          {benefit.maxAmount && (
            <div className="mt-6 pt-5 border-t border-line">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Hanggang</p>
              <p className="mt-1 text-3xl font-bold tracking-tight text-primary-600">
                ₱{benefit.maxAmount.toLocaleString()}
                {benefit.monthlyBenefit && <span className="text-base font-medium text-muted"> / buwan</span>}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-5 space-y-3">
        {/* Eligibility Requirements */}
        <div className="bg-white rounded-2xl p-4 border border-line">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${ORANGE}15` }}>
              <CheckCircle className="w-4 h-4" style={{ color: ORANGE }} />
            </div>
            <h2 className="font-bold text-gray-800">Mga Kwalipikasyon</h2>
          </div>
          <div className="space-y-3">
            {benefit.eligibility.ageMin && (
              <div className="flex items-center gap-3 text-sm">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: ORANGE }} />
                <span className="text-gray-700">Minimum na edad: {benefit.eligibility.ageMin} taon</span>
              </div>
            )}
            {benefit.eligibility.ageMax && (
              <div className="flex items-center gap-3 text-sm">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: ORANGE }} />
                <span className="text-gray-700">Maximum na edad: {benefit.eligibility.ageMax} taon</span>
              </div>
            )}
            {benefit.eligibility.incomeThreshold && (
              <div className="flex items-center gap-3 text-sm">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: ORANGE }} />
                <span className="text-gray-700">Buwanang kita: Mas mababa sa ₱{benefit.eligibility.incomeThreshold.toLocaleString()}</span>
              </div>
            )}
            {benefit.eligibility.requirements?.map((req, idx) => (
              <div key={idx} className="flex items-center gap-3 text-sm">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: ORANGE }} />
                <span className="text-gray-700 capitalize">{req.replace(/_/g, ' ')}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Required Documents */}
        <div className="bg-white rounded-2xl p-4 border border-line">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${ORANGE}15` }}>
              <FileText className="w-4 h-4" style={{ color: ORANGE }} />
            </div>
            <h2 className="font-bold text-gray-800">Mga Kailangang Dokumento</h2>
          </div>
          <div className="space-y-2">
            {benefit.documents.map((doc, idx) => (
              <div key={idx} className="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0">
                <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-gray-700">{doc}</span>
              </div>
            ))}
          </div>
        </div>

        {/* How to apply: 3 steps built from this benefit's own data */}
        <div className="bg-white rounded-2xl p-4 border border-line">
          <h2 className="font-bold text-foreground mb-4">Paano mag-apply</h2>
          <ol className="space-y-4">
            {[
              { title: 'Ihanda ang mga dokumento', body: 'Dalhin ang mga nakalista sa itaas, pati photocopy.' },
              {
                title: 'Pumunta sa opisina',
                body: benefit.howToApply || `${benefit.agency} office na pinakamalapit sa iyo`,
                meta: 'Karaniwang bukas Lunes–Biyernes, 8:00 AM–5:00 PM',
              },
              { title: 'Magtanong kung may kulang', body: (benefit.contact || `Kontakin ang ${benefit.agency} para sa detalye`).split(/\s*\|\s*/) },
            ].map((st, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-primary-50 text-primary-600 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground">{st.title}</p>
                  {[].concat(st.body).map((line, i) => (
                    <p key={i} className="text-sm text-muted mt-0.5 leading-relaxed break-words">{line}</p>
                  ))}
                  {st.meta && <p className="text-xs text-muted-light mt-1">{st.meta}</p>}
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Official Website */}
        {safeHttpsUrl(benefit.url) && (
          <a
            href={safeHttpsUrl(benefit.url)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 bg-white rounded-2xl p-4 border border-line"
          >
            <div className="w-9 h-9 rounded-lg bg-primary-50 flex items-center justify-center">
              <ExternalLink className="w-4 h-4 text-primary-500" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-foreground text-sm">Opisyal na website</p>
              <p className="text-xs text-muted">{benefit.agency}</p>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-light" />
          </a>
        )}

        {/* Sources */}
        {(benefit.lastVerified || benefit.sources?.length > 0) && (
          <div className="bg-white rounded-2xl p-4 border border-line">
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-bold text-gray-800 text-sm">Pinagmulan ng impormasyon</h2>
              {benefit.lastVerified && (
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-primary-50 text-primary-700 font-medium">
                  Na-verify {formatVerified(benefit.lastVerified)}
                </span>
              )}
            </div>
            <ul className="space-y-1.5">
              {benefit.sources?.filter((src) => safeHttpsUrl(src)).map((src) => (
                <li key={src}>
                  <a
                    href={safeHttpsUrl(src)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-primary-600 hover:underline flex items-start gap-1.5"
                  >
                    <ExternalLink className="w-3 h-3 mt-0.5 flex-shrink-0" />
                    {hostOf(src)}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Important Notice */}
        <div className="rounded-2xl p-4 border border-line">
          <div className="flex gap-3">
            <AlertCircle className="w-5 h-5 text-muted flex-shrink-0" />
            <div>
              <h4 className="font-semibold text-foreground text-sm">Paalala</h4>
              <p className="text-xs text-muted mt-1 leading-relaxed">
                Ang app na ito ay gabay lamang. Ang tunay na eligibility ay malalaman sa opisina kapag nag-submit na. Ang mga requirements ay maaaring mag-iba depende sa lokasyon.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Fixed Bottom Back Button */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur border-t border-line p-4" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 8px) + 16px)' }}>
        <button
          onClick={() => navigate('/check')}
          className="max-w-2xl mx-auto w-full py-4 rounded-xl font-semibold text-base flex items-center justify-center gap-2 active:scale-[0.98] transition bg-primary-500 hover:bg-primary-600 text-white"
        >
          <ArrowLeft className="w-5 h-5" />
          Bumalik sa Resulta
        </button>
      </div>
    </div>
  );
};

export default BenefitDetail;
