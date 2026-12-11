// The checker's question steps: 4 short screens, mostly tap-to-answer.
// Only questions the eligibility rules actually use are asked; follow-up
// questions appear only when the answer above them makes them relevant.
import { useEffect, useRef, useState } from 'react';
import {
  User, Briefcase, Users, HeartHandshake, Check, Minus, Plus, ChevronDown,
} from 'lucide-react';
import { statusesOf, toggleStatus, toggleInList, inList } from '../utils/employment';

// eslint-disable-next-line react-refresh/only-export-components -- step list shared with the checker
export const QUICK_STEPS = [
  { num: 1, name: 'Ikaw', icon: User },
  { num: 2, name: 'Trabaho', icon: Briefcase },
  { num: 3, name: 'Pamilya', icon: Users },
  { num: 4, name: 'Kailangan', icon: HeartHandshake },
];

// ---------- small building blocks ----------

const StepTitle = ({ title, subtitle }) => (
  <div className="mb-5">
    <h2 className="text-2xl font-bold tracking-tight text-foreground leading-tight">{title}</h2>
    {subtitle && <p className="text-sm text-muted mt-1">{subtitle}</p>}
  </div>
);

const Question = ({ label, hint, children }) => (
  <div className="bg-white rounded-2xl p-4 border border-line">
    <p className="font-semibold text-foreground leading-snug">{label}</p>
    {hint && <p className="text-xs text-muted mt-0.5">{hint}</p>}
    <div className="mt-3.5">{children}</div>
  </div>
);

// A dropdown for questions with many answers, so the screen isn't a wall of
// pills. Single: picking closes it. Multi: each row toggles, "Tapos" closes.
// The list opens in the flow (pushing what's below down) rather than floating,
// so it never covers the question or hides behind the sticky Susunod bar.
const Dropdown = ({ options, value, onChange, multi = false, placeholder }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    // Bring the whole list into view, clear of the sticky Bumalik/Susunod bar.
    const panel = panelRef.current;
    if (panel) {
      const hidden = panel.getBoundingClientRect().bottom - (window.innerHeight - 110);
      if (hidden > 0) window.scrollBy({ top: hidden, behavior: 'smooth' });
    }
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  const isOn = (v) => (multi ? (value || []).includes(v) : value === v);
  const picked = options.filter((o) => isOn(o.value));
  const summary = picked.length === 0
    ? (placeholder || (multi ? 'Pumili (puwedeng higit sa isa)' : 'Pumili'))
    : picked.length <= 2
      ? picked.map((o) => o.label).join(', ')
      : `${picked[0].label}, ${picked[1].label} +${picked.length - 2}`;

  return (
    <div ref={ref}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`w-full flex items-center gap-2 px-4 py-3 rounded-xl border text-left text-sm font-medium transition ${
          open ? 'border-brand-500 bg-white' : 'border-line bg-surface hover:border-brand-200'
        }`}
      >
        <span className={`flex-1 truncate ${picked.length ? 'text-foreground' : 'text-muted'}`}>{summary}</span>
        {multi && picked.length > 0 && (
          <span className="text-xs font-bold text-white bg-brand-500 rounded-full min-w-5 h-5 px-1.5 flex items-center justify-center">
            {picked.length}
          </span>
        )}
        <ChevronDown className={`w-4 h-4 text-muted flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div ref={panelRef} className="mt-1.5 bg-white border border-line rounded-xl shadow-md overflow-hidden">
          <ul role="listbox" aria-multiselectable={multi || undefined} className="max-h-72 overflow-y-auto py-1">
            {options.map((o) => {
              const on = isOn(o.value);
              return (
                <li key={String(o.value)} role="option" aria-selected={on}>
                  <button
                    type="button"
                    onClick={() => { onChange(o.value); if (!multi) setOpen(false); }}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left text-sm transition ${
                      on ? 'bg-brand-50 text-brand-700 font-semibold' : 'text-foreground hover:bg-surface'
                    }`}
                  >
                    {multi && (
                      <span className={`w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 border-2 ${
                        on ? 'bg-brand-500 border-brand-500' : 'border-line'
                      }`}>
                        {on && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
                      </span>
                    )}
                    <span className="flex-1">{o.label}</span>
                    {!multi && on && <Check className="w-4 h-4 text-brand-500" strokeWidth={3} />}
                  </button>
                </li>
              );
            })}
          </ul>
          {multi && (
            <div className="border-t border-line p-2">
              <button type="button" onClick={() => setOpen(false)}
                className="w-full py-2.5 rounded-lg bg-brand-500 text-white text-sm font-semibold active:scale-[0.98]">
                Tapos
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Answers to pick from. Short lists (3 or fewer) are a row of pills you can
// see at a glance; longer lists fold into a dropdown. Single choice by
// default; with `multi`, value is an array and each pill toggles.
const Choice = (props) => {
  if (props.options.length > 3) return <Dropdown {...props} />;
  return <Pills {...props} />;
};

const Pills = ({ options, value, onChange, multi = false }) => (
  <div className="flex flex-wrap gap-2" role={multi ? 'group' : undefined}>
    {options.map((o) => {
      const active = multi ? (value || []).includes(o.value) : value === o.value;
      return (
        <button
          key={String(o.value)}
          type="button"
          aria-pressed={active}
          onClick={() => onChange(o.value)}
          className={`px-4 py-2.5 rounded-xl text-sm font-medium border transition active:scale-[0.97] ${
            active
              ? 'bg-brand-500 border-brand-500 text-white'
              : 'bg-surface border-transparent text-foreground hover:border-brand-200'
          }`}
        >
          {multi && active && <Check className="inline w-4 h-4 -ml-1 mr-1 align-[-3px]" strokeWidth={3} />}
          {o.label}
        </button>
      );
    })}
  </div>
);

// Multi choice: a tile you tap on and off. Children are follow-up questions shown when on.
const Tick = ({ checked, onChange, label, sub, children }) => (
  <div className={`rounded-xl border transition ${checked ? 'border-brand-300 bg-brand-50' : 'border-line bg-white hover:border-brand-200'}`}>
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="w-full flex items-center gap-3 px-3.5 py-3 text-left"
    >
      <span
        className={`w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 border-2 transition ${
          checked ? 'bg-brand-500 border-brand-500' : 'border-line'
        }`}
      >
        {checked && <Check className="w-4 h-4 text-white" strokeWidth={3} />}
      </span>
      <span className="flex-1">
        <span className="block text-sm font-medium text-foreground">{label}</span>
        {sub && <span className="block text-xs text-muted">{sub}</span>}
      </span>
    </button>
    {checked && children && <div className="px-3.5 pb-3.5 pl-12 space-y-3">{children}</div>}
  </div>
);

const SubLabel = ({ children }) => <p className="text-xs font-semibold text-muted mb-1.5">{children}</p>;

const Stepper = ({ value, onChange, min = 0, max = 15 }) => (
  <div className="inline-flex items-center gap-3">
    <button type="button" onClick={() => onChange(Math.max(min, value - 1))}
      className="w-9 h-9 rounded-lg bg-white border border-line flex items-center justify-center active:scale-95">
      <Minus className="w-4 h-4" />
    </button>
    <span className="w-6 text-center font-bold text-lg">{value}</span>
    <button type="button" onClick={() => onChange(Math.min(max, value + 1))}
      className="w-9 h-9 rounded-lg bg-white border border-line flex items-center justify-center active:scale-95">
      <Plus className="w-4 h-4" />
    </button>
  </div>
);

const ageFromBirthDate = (birthDate) => {
  if (!birthDate) return '';
  const b = new Date(birthDate);
  const t = new Date();
  let age = t.getFullYear() - b.getFullYear();
  const m = t.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && t.getDate() < b.getDate())) age--;
  return age;
};

// ---------- Step 1: Ikaw ----------

export const StepAboutYou = ({ formData, set }) => {
  const age = ageFromBirthDate(formData.birthDate);
  const setAge = (raw) => {
    const n = parseInt(raw, 10);
    if (!raw || Number.isNaN(n)) return set({ birthDate: '', isSenior: false });
    const a = Math.min(Math.max(n, 0), 120);
    // Jan 1 of the birth year keeps the computed age equal to what was typed.
    set({ birthDate: `${new Date().getFullYear() - a}-01-01`, isSenior: a >= 60 });
  };

  return (
    <div className="space-y-3 animate-fade-in">
      <StepTitle icon={User} title="Tungkol sa iyo" subtitle="3 mabilis na tanong" />

      <Question label="Ilang taon ka na?">
        <div className="flex items-center gap-3">
          <input
            type="number"
            inputMode="numeric"
            min="0"
            max="120"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            placeholder="hal. 35"
            className="input-premium text-2xl font-bold text-center"
            style={{ width: "8rem" }}
          />
          <span className="text-muted">taong gulang</span>
        </div>
      </Question>

      <Question label="Kasarian">
        <Choice
          value={formData.gender}
          onChange={(v) => set({ gender: v })}
          options={[{ value: 'Female', label: 'Babae' }, { value: 'Male', label: 'Lalaki' }]}
        />
      </Question>

      <Question label="Gaano ka na katagal nakatira sa Naga City?" hint="May mga programa ng lungsod na may minimum na taon ng paninirahan.">
        <Choice
          value={String(formData.yearsInNaga)}
          onChange={(v) => set({ yearsInNaga: v })}
          options={[
            { value: '0', label: 'Wala pang 1 taon' },
            { value: '1', label: '1–2 taon' },
            { value: '3', label: '3–4 taon' },
            { value: '5', label: '5–9 taon' },
            { value: '10', label: '10 taon pataas' },
          ]}
        />
        <div className="mt-3">
          <Tick
            checked={formData.isRegisteredVoter}
            onChange={(v) => set({ isRegisteredVoter: v })}
            label="Rehistradong botante sa Naga"
          />
        </div>
      </Question>
    </div>
  );
};

// ---------- Step 2: Trabaho at kita ----------

const JOB_CHIPS = ['Magsasaka', 'Mangingisda', 'Driver', 'Vendor'];

export const StepWork = ({ formData, set }) => {
  const statuses = statusesOf(formData);
  const toggle = (v) => {
    const next = toggleStatus(statuses, v);
    set({
      employmentStatuses: next,
      employmentStatus: next[0] || '', // kept for older code paths
      // keep the matching ticks in later steps in sync
      isOFW: v === 'ofw' ? next.includes('ofw') : formData.isOFW,
      isStudent: v === 'student' ? next.includes('student') : formData.isStudent,
      isGovernmentEmployee: next.includes('employed') ? formData.isGovernmentEmployee : false,
    });
  };

  return (
  <div className="space-y-3 animate-fade-in">
    <StepTitle icon={Briefcase} title="Trabaho at kita" subtitle="Para malaman kung anong tulong ang bagay sa iyo" />

    <Question label="Ano ang kalagayan mo sa trabaho?" hint="Piliin lahat ng tugma, hal. may trabaho at nag-aaral din.">
      <Choice
        multi
        value={statuses}
        onChange={toggle}
        options={[
          { value: 'employed', label: 'May trabaho' },
          { value: 'self-employed', label: 'Sariling negosyo' },
          { value: 'contractual', label: 'Contractual / part-time' },
          { value: 'unemployed', label: 'Walang trabaho' },
          { value: 'displaced', label: 'Kakatanggal sa trabaho' },
          { value: 'ofw', label: 'OFW' },
          { value: 'retired', label: 'Retirado' },
          { value: 'student', label: 'Estudyante' },
          { value: 'homemaker', label: 'Nasa bahay' },
        ]}
      />
      {statuses.includes('employed') && (
        <div className="mt-3">
          <Tick
            checked={formData.isGovernmentEmployee}
            onChange={(v) => set({ isGovernmentEmployee: v, hasGSIS: v ? true : formData.hasGSIS })}
            label="Empleyado ng gobyerno"
          />
        </div>
      )}
    </Question>

    <Question label="Ano ang hanapbuhay mo?" hint="Opsyonal. Puwedeng higit sa isa. May tulong para sa magsasaka, mangingisda at driver.">
      <input
        type="text"
        value={formData.occupation}
        onChange={(e) => set({ occupation: e.target.value })}
        placeholder="hal. Tindera, Driver, Magsasaka"
        className="input-premium text-base"
      />
      <div className="flex flex-wrap gap-2 mt-2">
        {JOB_CHIPS.map((j) => (
          <button key={j} type="button" aria-pressed={inList(formData.occupation, j)}
            onClick={() => set({ occupation: toggleInList(formData.occupation, j) })}
            className={`px-3 py-1.5 rounded-full text-xs font-medium ${inList(formData.occupation, j) ? 'bg-brand-500 text-white' : 'bg-surface text-foreground'}`}>
            {inList(formData.occupation, j) && <Check className="inline w-3.5 h-3.5 -ml-0.5 mr-1 align-[-2px]" strokeWidth={3} />}
            {j}
          </button>
        ))}
      </div>
    </Question>

    <Question label="Magkano ang kita ng buong pamilya kada buwan?" hint="Pagsamahin ang kita ng lahat ng nagtatrabaho sa bahay. Tantya lang ay okay.">
      <div className="flex items-center gap-2">
        <span className="text-xl font-bold text-muted">₱</span>
        <input
          type="number"
          inputMode="numeric"
          min="0"
          value={formData.monthlyIncome}
          onChange={(e) => set({ monthlyIncome: e.target.value })}
          placeholder="hal. 12000"
          className="input-premium text-xl font-bold"
        />
      </div>
    </Question>
  </div>
  );
};

// ---------- Step 3: Pamilya at sitwasyon ----------

export const StepFamily = ({ formData, set }) => {
  const age = ageFromBirthDate(formData.birthDate);
  return (
    <div className="space-y-3 animate-fade-in">
      <StepTitle icon={Users} title="Pamilya at sitwasyon" subtitle="Piliin lahat ng tugma sa iyo" />

      <div className="space-y-2">
        <Tick checked={formData.hasChildren} label="May anak ako"
          onChange={(v) => set({ hasChildren: v, numberOfChildren: v ? Math.max(1, formData.numberOfChildren || 0) : 0 })}>
          <div>
            <SubLabel>Ilang anak?</SubLabel>
            <Stepper value={formData.numberOfChildren || 1} min={1} onChange={(n) => set({ numberOfChildren: n })} />
          </div>
          <Tick checked={formData.hasChildrenInSchool} onChange={(v) => set({ hasChildrenInSchool: v })} label="May anak na nag-aaral" />
        </Tick>

        {formData.gender !== 'Male' && (
          <Tick checked={formData.isPregnant} onChange={(v) => set({ isPregnant: v })} label="Buntis ako" />
        )}

        <Tick checked={formData.isSoloParent} onChange={(v) => set({ isSoloParent: v })} label="Solo parent ako">
          <Tick checked={formData.hasSoloParentId} onChange={(v) => set({ hasSoloParentId: v })} label="May Solo Parent ID na" />
        </Tick>

        <Tick checked={formData.isPWD} onChange={(v) => set({ isPWD: v, hasDisability: v })} label="May kapansanan (PWD)">
          <Tick checked={formData.hasPWDId} onChange={(v) => set({ hasPWDId: v })} label="May PWD ID na" />
        </Tick>

        {age >= 60 && (
          <Tick checked={formData.hasOSCAId} onChange={(v) => set({ hasOSCAId: v })} label="May Senior Citizen (OSCA) ID na">
            <Tick checked={formData.hasSSSorGSIS} onChange={(v) => set({ hasSSSorGSIS: v })}
              label="Tumatanggap na ng pension (SSS, GSIS o PVAO)" />
          </Tick>
        )}

        <Tick checked={formData.isStudent} label="Nag-aaral ako ngayon"
          onChange={(v) => {
            const s = statusesOf(formData).filter((x) => x !== 'student');
            const next = v ? [...s, 'student'] : s;
            set({ isStudent: v, employmentStatuses: next, employmentStatus: next[0] || '' });
          }}>
          <div>
            <SubLabel>Antas</SubLabel>
            <Choice value={formData.studentLevel} onChange={(v) => set({ studentLevel: v })}
              options={[
                { value: 'highschool', label: 'High school' },
                { value: 'senior-high', label: 'Senior high' },
                { value: 'vocational', label: 'TESDA / vocational' },
                { value: 'college', label: 'College' },
              ]} />
          </div>
          <div>
            <SubLabel>Paaralan</SubLabel>
            <Choice value={formData.schoolType} onChange={(v) => set({ schoolType: v })}
              options={[
                { value: 'public', label: 'Public' },
                { value: 'suc', label: 'State univ. (SUC/LUC)' },
                { value: 'private', label: 'Private' },
              ]} />
          </div>
        </Tick>

        <Tick checked={formData.isIn4Ps} onChange={(v) => set({ isIn4Ps: v, isInListahanan: v ? true : formData.isInListahanan })}
          label="Miyembro ng 4Ps" />
        <Tick checked={formData.isInListahanan} onChange={(v) => set({ isInListahanan: v })}
          label="Nasa Listahanan ng DSWD" sub="Nai-survey ng DSWD bilang mahirap na pamilya" />
      </div>

      <Question label="Saan kayo nakatira?">
        <Choice
          value={formData.housingType}
          onChange={(v) => set({ housingType: v })}
          options={[
            { value: 'owned', label: 'Sariling bahay' },
            { value: 'rented', label: 'Umuupa' },
            { value: 'relatives', label: 'Nakikitira sa kamag-anak' },
            { value: 'informal', label: 'Informal settler' },
          ]}
        />
        {formData.housingType && formData.housingType !== 'owned' && (
          <div className="mt-3">
            <Tick checked={formData.wantsToBuyHome} onChange={(v) => set({ wantsToBuyHome: v, isFirstTimeHomebuyer: v })}
              label="Gusto naming magkaroon ng sariling bahay o lote" />
          </div>
        )}
      </Question>
    </div>
  );
};

// ---------- Step 4: Pangangailangan at membership ----------

const SSS_RANGES = [
  { value: 6, label: 'Wala pang 12' },
  { value: 12, label: '12–17' },
  { value: 18, label: '18–35' },
  { value: 36, label: '36–119' },
  { value: 120, label: '120 pataas' },
];

export const StepNeeds = ({ formData, set }) => (
  <div className="space-y-4 animate-fade-in">
    <StepTitle icon={HeartHandshake} title="Ano ang kailangan mo?" subtitle="Piliin lahat ng tugma. Puwedeng wala." />

    <div className="space-y-2">
      <Tick checked={formData.hasMedicalNeed} onChange={(v) => set({ hasMedicalNeed: v, needsMedication: v })}
        label="Pampagamot o pang-ospital" />
      <Tick checked={formData.hasChronicIllness} onChange={(v) => set({ hasChronicIllness: v })}
        label="May pangmatagalang sakit" sub="hal. diabetes, sakit sa puso, kanser, dialysis" />
      <Tick checked={formData.needsBurial} onChange={(v) => set({ needsBurial: v })}
        label="Pampalibing" sub="May namatay sa pamilya kamakailan" />
      <Tick checked={formData.isDisasterAffected} onChange={(v) => set({ isDisasterAffected: v })}
        label="Nasalanta ng bagyo, baha o sunog">
        <Tick checked={formData.isEvacuated} onChange={(v) => set({ isEvacuated: v })} label="Lumikas kami / nasa evacuation center" />
      </Tick>
      <Tick checked={formData.needsLivelihood} onChange={(v) => set({ needsLivelihood: v })}
        label="Puhunan o kabuhayan" sub="Gustong magsimula ng maliit na negosyo" />
      <Tick checked={formData.hasExistingBusiness} onChange={(v) => set({ hasExistingBusiness: v })}
        label="May maliit na negosyo na ako" />
    </div>

    <div>
      <p className="font-semibold text-foreground mb-2 px-1">Miyembro ka ba ng mga ito?</p>
      <div className="space-y-2">
        <Tick checked={formData.hasPhilHealth} onChange={(v) => set({ hasPhilHealth: v })} label="PhilHealth" />

        <Tick checked={formData.hasSSS} onChange={(v) => set({ hasSSS: v, sssContributions: v ? (formData.sssContributions || 6) : 0 })} label="SSS">
          <div>
            <SubLabel>Ilang buwan ka nang naghuhulog?</SubLabel>
            <Choice value={formData.sssContributions} onChange={(v) => set({ sssContributions: v })} options={SSS_RANGES} />
          </div>
          {statusesOf(formData).some((s) => s === 'unemployed' || s === 'displaced') && (
            <Tick checked={formData.isInvoluntarilySeparated} onChange={(v) => set({ isInvoluntarilySeparated: v })}
              label="Natanggal sa trabaho nang hindi ko kagustuhan" />
          )}
        </Tick>

        <Tick checked={formData.hasGSIS} onChange={(v) => set({ hasGSIS: v })} label="GSIS">
          <div>
            <SubLabel>Ilang taon sa serbisyo ng gobyerno?</SubLabel>
            <Choice value={formData.gsisYearsService} onChange={(v) => set({ gsisYearsService: v })}
              options={[{ value: 1, label: 'Wala pang 15' }, { value: 15, label: '15 pataas' }]} />
          </div>
          <Tick checked={formData.isGSISPensioner} onChange={(v) => set({ isGSISPensioner: v })} label="GSIS pensioner na ako" />
        </Tick>

        <Tick checked={formData.hasPagibig} onChange={(v) => set({ hasPagibig: v, pagibigContributions: v ? (formData.pagibigContributions || 12) : 0 })} label="Pag-IBIG">
          <div>
            <SubLabel>Ilang buwan ka nang naghuhulog?</SubLabel>
            <Choice value={formData.pagibigContributions} onChange={(v) => set({ pagibigContributions: v })}
              options={[{ value: 12, label: 'Wala pang 24' }, { value: 24, label: '24 pataas' }]} />
          </div>
        </Tick>
      </div>
    </div>

    <div>
      <p className="font-semibold text-foreground mb-2 px-1">OFW at iba pa</p>
      <div className="space-y-2">
        <Tick checked={formData.isOFW || formData.isDisplacedOFW} label="OFW ako (ngayon o dati)"
          onChange={(v) => set({ isOFW: v, isDisplacedOFW: v ? formData.isDisplacedOFW : false, hasOWWA: v ? formData.hasOWWA : false })}>
          <Tick checked={formData.isDisplacedOFW} onChange={(v) => set({ isDisplacedOFW: v })}
            label="Umuwi dahil sa gulo, pagkatanggal o problema sa abroad" />
          <Tick checked={formData.hasOWWA} onChange={(v) => set({ hasOWWA: v, owwaStatus: v ? 'active' : '' })}
            label="Active ang OWWA membership" />
        </Tick>
        <Tick checked={formData.isOFWDependent} onChange={(v) => set({ isOFWDependent: v })} label="May kapamilyang OFW">
          <Tick checked={formData.hasOWWA} onChange={(v) => set({ hasOWWA: v, owwaStatus: v ? 'active' : '' })}
            label="Active ang OWWA ng OFW" />
          <Tick checked={formData.ofwSalaryRange === '<=600'} onChange={(v) => set({ ofwSalaryRange: v ? '<=600' : '>600' })}
            label="Sahod ng OFW ay US$600 pababa kada buwan" />
        </Tick>
        <Tick checked={formData.isVeteran} onChange={(v) => set({ isVeteran: v })} label="Beterano ng digmaan (o asawa ng beterano)" />
        <Tick checked={formData.isPNPDependent} onChange={(v) => set({ isPNPDependent: v })}
          label="Anak ng pulis na nasawi o na-disable sa tungkulin" />
      </div>
    </div>
  </div>
);
