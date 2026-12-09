// The results screen: what the person may qualify for, grouped Naga City /
// national, plus "almost" matches, saving, and verified help numbers.
import { useNavigate } from 'react-router-dom';
import { ChevronRight, RotateCcw, Home, Phone } from 'lucide-react';
import SaveResults from './SaveResults';

const MONTHS = ['Enero', 'Pebrero', 'Marso', 'Abril', 'Mayo', 'Hunyo', 'Hulyo', 'Agosto', 'Setyembre', 'Oktubre', 'Nobyembre', 'Disyembre'];
const formatDate = (d) => `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;

const amountText = (b) =>
  b.maxAmount ? `Hanggang ₱${b.maxAmount.toLocaleString()}${b.monthlyBenefit ? '/buwan' : ''}` : null;

const isLocal = (b) => b.isLocal || /Naga|Camarines Sur/.test(b.agency);

const HELP = [
  { label: 'CSWDO Naga', number: '(054) 205-2980 loc. 3040', tel: '0542052980' },
  { label: 'OSCA Naga (Senior)', number: '(054) 205-2980 loc. 3170', tel: '0542052980' },
  { label: 'DOLE Hotline', number: '1349', tel: '1349' },
];

const BenefitRow = ({ benefit, note, onOpen }) => (
  <li>
    <button
      onClick={onOpen}
      className="w-full flex items-center gap-3 text-left px-4 py-3.5 hover:bg-surface/60 active:bg-surface transition"
    >
      <span className="flex-1 min-w-0">
        <span className="block font-medium text-foreground leading-snug">{benefit.name}</span>
        <span className="block text-sm text-muted mt-0.5">
          {benefit.agency}
          {amountText(benefit) && <span className="text-primary-600 font-medium"> · {amountText(benefit)}</span>}
        </span>
        {note && <span className="block text-xs text-muted mt-1">{note}</span>}
      </span>
      <ChevronRight className="w-4 h-4 text-muted-light flex-shrink-0" />
    </button>
  </li>
);

const Group = ({ title, count, children }) => (
  <section>
    <div className="flex items-baseline justify-between mb-2 px-1">
      <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{title}</h3>
      {count != null && <span className="text-xs text-muted">{count}</span>}
    </div>
    <ul className="bg-white border border-line rounded-2xl divide-y divide-line overflow-hidden">{children}</ul>
  </section>
);

const ResultsView = ({ results, onRestart }) => {
  const navigate = useNavigate();
  const eligible = results.benefits.filter((b) => b.isEligible);
  const local = eligible.filter(isLocal);
  const national = eligible.filter((b) => !isLocal(b));
  const almost = results.benefits.filter((b) => !b.isEligible && b.matchScore >= 50).slice(0, 5);
  const checkedAt = results.checkedAt ? new Date(results.checkedAt) : null;
  const open = (id) => navigate(`/benefits/${id}`);

  return (
    <div className="animate-fade-in space-y-8">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-sm font-medium text-muted hover:text-foreground"
        >
          <Home className="w-4 h-4" />
          Home
        </button>
        {checkedAt && <span className="text-xs text-muted">Na-check {formatDate(checkedAt)}</span>}
      </div>

      {/* Headline */}
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary-600">Resulta</p>
        {eligible.length > 0 ? (
          <h2 className="mt-2 text-3xl font-bold tracking-tight leading-tight">
            Puwede ka sa <span className="text-primary-500">{eligible.length}</span> na programa.
          </h2>
        ) : (
          <h2 className="mt-2 text-3xl font-bold tracking-tight leading-tight">Wala pang tugmang programa.</h2>
        )}
        <p className="mt-2 text-muted leading-relaxed">
          {eligible.length > 0
            ? 'Pindutin ang isang programa para makita ang mga dokumentong dadalhin at kung saan mag-apply.'
            : 'Subukang baguhin ang mga sagot, o tingnan ang mga programang malapit mo nang ma-qualify-an sa ibaba.'}
        </p>
      </header>

      {local.length > 0 && (
        <Group title="Naga City at Camarines Sur" count={local.length}>
          {local.map((b) => <BenefitRow key={b.id} benefit={b} onOpen={() => open(b.id)} />)}
        </Group>
      )}

      {national.length > 0 && (
        <Group title="National" count={national.length}>
          {national.map((b) => <BenefitRow key={b.id} benefit={b} onOpen={() => open(b.id)} />)}
        </Group>
      )}

      {almost.length > 0 && (
        <Group title="Malapit ka na rin dito">
          {almost.map((b) => (
            <BenefitRow key={b.id} benefit={b} note={`Kulang: ${b.reasons.slice(0, 2).join('; ')}`} onOpen={() => open(b.id)} />
          ))}
        </Group>
      )}

      <SaveResults results={results} />

      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={onRestart}
          className="flex items-center justify-center gap-2 px-4 py-3.5 bg-white border border-line text-foreground font-semibold rounded-xl hover:border-primary-200 active:scale-[0.98] transition"
        >
          <RotateCcw className="w-4 h-4" />
          Ulitin
        </button>
        <button
          onClick={() => navigate('/')}
          className="flex items-center justify-center gap-2 px-4 py-3.5 bg-white border border-line text-foreground font-semibold rounded-xl hover:border-primary-200 active:scale-[0.98] transition"
        >
          <Home className="w-4 h-4" />
          Home
        </button>
      </div>

      {/* Help */}
      <section>
        <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted mb-2 px-1">Kailangan ng tulong?</h3>
        <ul className="bg-white border border-line rounded-2xl divide-y divide-line">
          {HELP.map((h) => (
            <li key={h.label}>
              <a href={`tel:${h.tel}`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-surface/60">
                <span className="text-sm text-foreground min-w-0">{h.label}</span>
                <span className="flex items-center gap-1.5 text-sm font-medium text-primary-600 whitespace-nowrap">
                  <Phone className="w-3.5 h-3.5" />
                  {h.number}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <p className="text-xs text-muted leading-relaxed px-1">
        Gabay lamang ito batay sa mga sagot mo. Ang opisina pa rin ang magpapasya kung aprubado ka.
      </p>
    </div>
  );
};

export default ResultsView;
