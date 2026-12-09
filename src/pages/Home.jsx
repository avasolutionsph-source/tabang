import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import benefitsData from '../data/benefits.json';
import InstallApp from '../components/InstallApp';
import AvaLogo from '../components/AvaLogo';
import BrandLogo from '../components/BrandLogo';
import ColorBar from '../components/ColorBar';
import { track } from '../utils/track';
import {
  ArrowRight, ArrowUpRight, ShieldCheck, RotateCcw, ListChecks, Info, Facebook, Check, HeartHandshake, GraduationCap, Stethoscope, Briefcase, Plane, Shield, Accessibility, Users,
} from 'lucide-react';

// Same keys the checker uses to save its draft and results.
const DRAFT_STORAGE_KEY = 'eligibility-checker-draft';
const DRAFT_STEP_KEY = 'eligibility-checker-step';
const RESULTS_STORAGE_KEY = 'eligibility-checker-results';

const AVA_URL = 'https://www.facebook.com/avasolutionsph';

const readJSON = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
};

// Figures shown on the home screen, all read from benefits.json.
const benefits = benefitsData.benefits;
const nationalAgencies = [
  ...new Set(
    benefits
      .filter((b) => !b.agency.includes('Naga') && !b.agency.includes('Camarines Sur'))
      .flatMap((b) => b.agency.split('/').map((a) => a.trim()))
      .filter((a) => a !== 'Multiple' && a !== 'LGU')
  ),
];
const localOffices = ['CSWDO', 'OSCA', 'PDAO', 'CHO', 'ESSO', 'PESO', 'CamSur'];

// What each agency is, shown as a hover hint. Names only: no official
// logos or seals (see the not-official notice at the top).
const AGENCY_INFO = {
  DSWD: 'Social Welfare',
  DOLE: 'Labor & Employment',
  NCSC: 'Senior Citizens Commission',
  PhilHealth: 'Health Insurance',
  CHED: 'Higher Education',
  UniFAST: 'Free College & Grants',
  TESDA: 'Skills Training',
  OWWA: 'OFW Welfare',
  SSS: 'Social Security',
  GSIS: 'Gov’t Employee Insurance',
  'Pag-IBIG': 'Housing & Savings',
  PCSO: 'Medical Assistance',
  NAPOLCOM: 'Police Pension',
  PVAO: 'Veterans Affairs',
  DMW: 'Migrant Workers',
  DTI: 'Trade & Livelihood',
  DOH: 'Health',
  DA: 'Agriculture',
  LTFRB: 'Transport Franchising',
  DOTr: 'Transportation',
  CSWDO: 'City Social Welfare',
  OSCA: 'Senior Citizens Affairs',
  PDAO: 'PWD Affairs',
  CHO: 'City Health Office',
  ESSO: 'Scholarships & Sports',
  PESO: 'Metro PESO · Trabaho',
  CamSur: 'Provincial Government',
};

// Uniform name tiles: same size, one quiet style, full meaning on hover.
const AgencyTile = ({ code }) => (
  <li
    title={AGENCY_INFO[code]}
    className="flex items-center justify-center h-10 px-2 rounded-lg bg-surface text-[13px] font-medium text-foreground text-center"
  >
    {code}
  </li>
);


const AvaCredit = ({ light = false }) => (
  <a
    href={AVA_URL}
    target="_blank"
    rel="noopener noreferrer"
    className={`flex items-center gap-2 transition ${light ? 'text-white/70 hover:text-white' : 'text-muted hover:text-foreground'}`}
    title="Ginawa ng AVA Solutions PH"
  >
    <span className="text-[11px] font-medium uppercase tracking-[0.14em]">Gawa ng</span>
    <AvaLogo tone={light ? 'white' : 'ink'} className="h-7 w-auto" />
  </a>
);

const SectionTitle = ({ title, sub }) => (
  <div className="mb-5">
    <h2 className="text-xl sm:text-2xl font-bold tracking-tight">{title}</h2>
    {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
  </div>
);

// "Sino ka?" tiles. Counts come from each benefit's own requirement tags,
// so the numbers stay true when benefits.json changes.
const PERSONAS = [
  { label: 'Senior citizen', icon: HeartHandshake, tags: ['senior', 'osca_registered', 'no_pension', 'gsis_pensioner', 'sss_pensioner'], minAge: 60 },
  { label: 'Estudyante', icon: GraduationCap, tags: ['student', 'college_student', 'hs_graduate', 'enrolled_in_suc_luc', 'student_or_osy', 'out_of_school_youth', 'new_graduate', 'premed_graduate', 'child_in_public_school', 'out_of_school_unpaid_fees'] },
  { label: 'May sakit / pampagamot', icon: Stethoscope, tags: ['medical_need', 'hospitalized', 'philhealth_member', 'pregnant'] },
  { label: 'Walang trabaho o kabuhayan', icon: Briefcase, tags: ['unemployed', 'displaced_worker', 'underemployed', 'needs_livelihood', 'with_viable_project', 'involuntarily_separated', 'willing_to_train'] },
  { label: 'OFW at pamilya', icon: Plane, tags: ['ofw', 'active_owwa', 'displaced_ofw', 'distressed_ofw', 'returning_ofw', 'low_income_ofw', 'ofw_beneficiary', 'ofw_dependent', 'ofw_or_family'] },
  { label: 'May SSS, Pag‑IBIG o GSIS', icon: Shield, tags: ['sss_member', 'pagibig_member', 'gsis_member', 'government_employee'], prefix: ['sss_', 'pagibig_', 'gsis_'] },
  { label: 'PWD', icon: Accessibility, tags: ['pwd'] },
  { label: 'Solo parent', icon: Users, tags: ['solo_parent'] },
].map((p) => ({
  ...p,
  count: benefits.filter((b) => {
    const req = b.eligibility?.requirements || [];
    return (
      req.some((r) => p.tags.includes(r) || (p.prefix || []).some((x) => r.startsWith(x))) ||
      (p.minAge && (b.eligibility?.ageMin ?? 0) >= p.minAge)
    );
  }).length,
}));

// Mt. Isarog, Naga's everyday skyline: a broad volcano with a notched summit,
// centred, drawn as a light teal line on white. The sky above the peak is
// spare room so "slice" scaling never crops the summit on wide screens.
const RIDGE =
  'M0 232 C250 227 400 208 480 184 C534 168 562 150 588 137 L600 146 L613 136 C640 148 670 166 722 184 C800 210 950 227 1200 232';
const Isarog = ({ className = '' }) => (
  <svg viewBox="0 0 1200 240" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden>
    <defs>
      <linearGradient id="isarog-fill" x1="0" y1="0.55" x2="0" y2="1">
        <stop offset="0" stopColor="#E3F1D6" stopOpacity="1" />
        <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
      </linearGradient>
    </defs>
    <path d={`${RIDGE} L1200 240 L0 240Z`} fill="url(#isarog-fill)" />
    <path d={RIDGE} fill="none" stroke="#8CC665" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
  </svg>
);

const Home = () => {
  const navigate = useNavigate();
  const { setEligibleBenefits, setAllBenefitResults } = useApp();

  const savedResults = readJSON(RESULTS_STORAGE_KEY);
  const savedDraft = readJSON(DRAFT_STORAGE_KEY);
  const hasResults = Array.isArray(savedResults?.benefits);
  const hasDraft = !hasResults && !!(savedDraft?.firstName || savedDraft?.birthDate || savedDraft?.barangay);

  const [cleared, setCleared] = useState(false);

  const wipeSaved = () => {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
    localStorage.removeItem(DRAFT_STEP_KEY);
    localStorage.removeItem(RESULTS_STORAGE_KEY);
    setEligibleBenefits([]);
    setAllBenefitResults([]);
  };

  const startFresh = () => {
    wipeSaved();
    track('check_start');
    navigate('/check');
  };

  // "Burahin ang mga sagot ko": removes everything this app stored on the device.
  const clearMyData = () => {
    if (!window.confirm('Burahin ang lahat ng sagot at resulta na naka-save sa device na ito?')) return;
    wipeSaved();
    setCleared(true);
  };

  return (
    <div className="min-h-screen bg-white text-foreground">
      <nav className="max-w-5xl mx-auto px-5 pt-5 flex items-center justify-between">
        <BrandLogo tagline markClassName="w-9 h-9" />
        <AvaCredit />
      </nav>

      {/* Hero: white, centred, one message, one action */}
      <header className="max-w-3xl mx-auto px-5 pt-12 sm:pt-24 text-center">
        <ColorBar segment="w-7" height="h-1" />
        <h1 className="mt-6 text-[2.5rem] sm:text-6xl font-bold tracking-tight leading-[1.05]">
          Anong tulong ang
          <br />
          <span className="text-primary-500">puwede sa iyo?</span>
        </h1>

        <div className="mt-9 flex flex-col sm:flex-row sm:justify-center gap-3">
          <button
            onClick={startFresh}
            className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-primary-500 hover:bg-primary-600 text-white font-semibold rounded-xl shadow-[0_8px_20px_-8px_rgba(27,114,181,0.6)] active:scale-[0.98] transition"
          >
            Simulan ang Check
            <ArrowRight className="w-5 h-5" />
          </button>
          {(hasResults || hasDraft) && (
            <button
              onClick={() => navigate('/check')}
              className="inline-flex items-center justify-center gap-2 px-5 py-4 bg-white border border-line hover:border-primary-200 text-foreground font-semibold rounded-xl transition"
            >
              {hasResults ? <ListChecks className="w-5 h-5 text-primary-500" /> : <RotateCcw className="w-5 h-5 text-primary-500" />}
              {hasResults ? `Huling resulta · ${savedResults.eligibleCount ?? 0} programa` : 'Ituloy ang check'}
            </button>
          )}
        </div>

        <p className="mt-6 text-sm text-muted">Mga 3 minuto · Walang login · Libre</p>
        <p className="mt-1 text-xs text-muted-light">Hindi opisyal na app ng gobyerno o ng anumang pulitiko.</p>
      </header>

      {/* Mt. Isarog band */}
      <div className="mt-2 sm:mt-10 h-32 sm:h-44">
        <Isarog className="w-full h-full" />
      </div>

      <main className="max-w-5xl mx-auto px-5 pt-12 sm:pt-16 pb-20 space-y-20">
        {/* Who are you? */}
        <section>
          <SectionTitle title="Sino ka?" sub="Ilang programa ang para sa bawat sitwasyon. Puwedeng higit sa isa." />
          <ul className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            {PERSONAS.map(({ label, icon, count }) => {
              const Icon = icon;
              return (
                <li key={label}>
                  <button
                    onClick={startFresh}
                    className="group w-full h-full flex flex-col items-start text-left rounded-2xl bg-white border border-line hover:border-primary-300 hover:shadow-[0_10px_30px_-18px_rgba(27,114,181,0.5)] p-4 transition active:scale-[0.98]"
                  >
                    <span className="w-full flex items-center justify-between">
                      <span className="w-9 h-9 rounded-xl bg-primary-50 flex items-center justify-center">
                        <Icon className="w-[18px] h-[18px] text-primary-500" />
                      </span>
                      <ArrowRight className="w-4 h-4 text-muted-light group-hover:text-primary-500 group-hover:translate-x-0.5 transition" />
                    </span>
                    <span className="block mt-4 text-[15px] font-semibold leading-snug text-foreground">{label}</span>
                    <span className="block mt-auto pt-1 text-sm font-medium text-primary-600">{count} programa</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Agencies covered */}
        <section>
          <SectionTitle
            title={`Kasama ang ${localOffices.length + nationalAgencies.length} na ahensya`}
            sub="Mga programa ng lungsod, probinsya at national na gobyerno."
          />
          <div className="bg-white border border-line rounded-2xl divide-y divide-line">
            {[
              { label: 'Naga City at Camarines Sur', items: localOffices },
              { label: 'National', items: nationalAgencies },
            ].map(({ label, items }) => (
              <div key={label} className="p-4 sm:p-6">
                <p className="text-sm font-semibold text-foreground mb-3">{label}</p>
                <ul className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-7 gap-2">
                  {items.map((a) => <AgencyTile key={a} code={a} />)}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Trust: privacy + not-official, said once */}
        <section>
          <SectionTitle title="Bago ka magsimula" />
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="bg-white border border-line rounded-2xl p-5">
              <ShieldCheck className="w-5 h-5 text-primary-500" />
              <p className="mt-3 font-semibold">Sa phone mo lang naka-save</p>
              <p className="mt-1 text-sm text-muted leading-relaxed">
                Walang account, at walang ipinapadalang sagot kahit saan. Bilang lang ng bumisita ang naitatala, walang
                pangalan.{' '}
                <Link to="/privacy" className="text-primary-600 underline underline-offset-2 decoration-primary-200">Privacy</Link>
              </p>
              {(hasResults || hasDraft) && (
                <button
                  onClick={clearMyData}
                  className="mt-3 text-sm font-medium text-primary-600 hover:text-primary-700 underline underline-offset-4 decoration-primary-200"
                >
                  Burahin ang mga sagot ko
                </button>
              )}
              {cleared && !hasResults && !hasDraft && (
                <p className="mt-3 text-sm font-medium text-success">Nabura na ang mga sagot mo sa device na ito.</p>
              )}
            </div>
            <div className="bg-white border border-line rounded-2xl p-5">
              <Info className="w-5 h-5 text-primary-500" />
              <p className="mt-3 font-semibold">Gabay lang, hindi aplikasyon</p>
              <p className="mt-1 text-sm text-muted leading-relaxed">
                Hindi ito opisyal na app ng gobyerno, ng City of Naga, o ng anumang pulitiko o party-list. Sa opisina pa
                rin mag-a-apply at sila ang magpapasya.
              </p>
            </div>
          </div>
          <div className="mt-3">
            <InstallApp />
          </div>
        </section>
      </main>

      {/* Footer: AVA Solutions PH */}
      <footer className="border-t border-line bg-surface">
        <div className="max-w-5xl mx-auto px-5 py-8 flex flex-col sm:flex-row gap-5 sm:items-center justify-between">
          <a href={AVA_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 group">
            <AvaLogo tone="ink" className="h-10 w-auto" />
            <span className="leading-tight">
              <span className="block text-sm font-semibold group-hover:text-primary-600 transition">Gawa ng AVA Solutions PH</span>
              <span className="block text-xs text-muted mt-0.5">Web apps at systems para sa negosyo, paaralan at gobyerno</span>
            </span>
          </a>
          <a
            href={AVA_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-line text-sm font-semibold hover:border-primary-200 hover:text-primary-600 transition"
          >
            <Facebook className="w-4 h-4" />
            I-message kami
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
        <p className="max-w-5xl mx-auto px-5 pb-8 text-xs text-muted leading-relaxed">
          © {new Date().getFullYear()} AVA Solutions PH · Ang impormasyon ay mula sa mga opisyal na pinagkunan na nakalista sa
          bawat benepisyo.
          <span className="block mt-2 space-x-4">
            <Link to="/privacy" className="hover:text-primary-600 underline underline-offset-2">Patakaran sa Privacy</Link>
            <Link to="/terms" className="hover:text-primary-600 underline underline-offset-2">Mga Tuntunin ng Paggamit</Link>
          </span>
        </p>
      </footer>
    </div>
  );
};

export default Home;
