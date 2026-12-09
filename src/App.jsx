import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Home from './pages/Home';
import EligibilityChecker from './pages/EligibilityChecker';
import BenefitDetail from './pages/BenefitDetail';

const App = () => (
  <AppProvider>
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/check" element={<EligibilityChecker />} />
        <Route path="/benefits/:id" element={<BenefitDetail />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  </AppProvider>
);

export default App;
