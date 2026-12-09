import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import './index.css'
import App from './App.jsx'
import { track, trackVisit } from './utils/track'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Offline support + "Add to Home Screen". Only in production builds so the
// dev server never serves stale cached files.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

// Anonymous visit count (not for the owner's own /stats page).
if (!location.pathname.startsWith('/stats')) trackVisit()
window.addEventListener('appinstalled', () => track('install'))

// Keep the browser's install prompt so the Home screen can offer "I-install".
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  window.__installPrompt = e;
  window.dispatchEvent(new Event('installable'));
});
