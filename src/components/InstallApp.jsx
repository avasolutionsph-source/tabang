// "I-install sa phone": Add to Home Screen. Android/Chrome/Edge get the
// browser's install prompt; iPhone gets the Share → Add to Home Screen tip.
import { useEffect, useState } from 'react';
import { Smartphone, Share } from 'lucide-react';

const isStandalone = () =>
  window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(window.navigator.userAgent);

const InstallApp = () => {
  const [canPrompt, setCanPrompt] = useState(() => !!window.__installPrompt);
  const [installed, setInstalled] = useState(isStandalone);

  useEffect(() => {
    const onInstallable = () => setCanPrompt(true);
    const onInstalled = () => { setInstalled(true); setCanPrompt(false); };
    window.addEventListener('installable', onInstallable);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('installable', onInstallable);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (installed) return null;

  const install = async () => {
    const prompt = window.__installPrompt;
    if (!prompt) return;
    prompt.prompt();
    const { outcome } = await prompt.userChoice;
    window.__installPrompt = null;
    setCanPrompt(false);
    if (outcome === 'accepted') setInstalled(true);
  };

  if (canPrompt) {
    return (
      <button
        onClick={install}
        className="w-full flex items-center gap-3 text-left bg-white border border-line rounded-xl px-4 py-3 hover:border-primary-200 transition"
      >
        <Smartphone className="w-5 h-5 text-primary-500 flex-shrink-0" />
        <span className="flex-1">
          <span className="block text-sm font-semibold">I-install sa phone</span>
          <span className="block text-xs text-muted">May sariling icon, nabubuksan kahit walang internet.</span>
        </span>
      </button>
    );
  }

  if (isIOS()) {
    return (
      <p className="flex items-start gap-3 text-sm text-muted bg-white border border-line rounded-xl px-4 py-3">
        <Share className="w-5 h-5 text-primary-500 flex-shrink-0" />
        <span>
          <span className="font-semibold text-foreground">I-install sa iPhone:</span> pindutin ang Share
          sa Safari, tapos piliin ang “Add to Home Screen”.
        </span>
      </p>
    );
  }

  return null;
};

export default InstallApp;
