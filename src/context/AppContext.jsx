import { createContext, useContext, useState } from 'react';

// Minimal context for the Tabang app.
// Results survive a page refresh via the checker's own saved results.
const RESULTS_STORAGE_KEY = 'eligibility-checker-results';

const loadSavedResults = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(RESULTS_STORAGE_KEY));
    return Array.isArray(saved?.benefits) ? saved.benefits : [];
  } catch {
    return [];
  }
};

const AppContext = createContext(null);

// eslint-disable-next-line react-refresh/only-export-components -- hook lives beside its provider
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};

export const AppProvider = ({ children }) => {
  const [allBenefitResults, setAllBenefitResults] = useState(loadSavedResults);
  const [eligibleBenefits, setEligibleBenefits] = useState(() =>
    loadSavedResults().filter((b) => b.isEligible)
  );

  // The full app also seeded demo records here; the checker fills its own form.
  const fillDemoData = () => {};

  return (
    <AppContext.Provider
      value={{ eligibleBenefits, setEligibleBenefits, allBenefitResults, setAllBenefitResults, fillDemoData }}
    >
      {children}
    </AppContext.Provider>
  );
};
