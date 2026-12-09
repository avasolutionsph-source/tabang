import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Home from './pages/Home';
import EligibilityChecker from './pages/EligibilityChecker';
import BenefitDetail from './pages/BenefitDetail';

// Loaded only when opened, so the main app stays small.
const Privacy = lazy(() => import('./pages/Privacy'));
const Terms = lazy(() => import('./pages/Terms'));
const Stats = lazy(() => import('./pages/Stats'));

const App = () => (
  <AppProvider>
    <Router>
      <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/check" element={<EligibilityChecker />} />
        <Route path="/benefits/:id" element={<BenefitDetail />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/stats" element={<Stats />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>
    </Router>
  </AppProvider>
);

export default App;
