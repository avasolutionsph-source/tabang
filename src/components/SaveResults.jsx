// "I-save ang resulta": turns the eligible benefits into a clean summary the
// user can keep on their phone (PNG to gallery / Messenger) or print as PDF.
// Everything happens on the device; nothing is uploaded.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { toBlob } from 'html-to-image';
import QRCode from 'qrcode';
import { Download, Printer, Share2, Loader2 } from 'lucide-react';
import AvaLogo from './AvaLogo';
import { BrandMark } from './BrandLogo';
import { track } from '../utils/track';

const MONTHS = ['Enero', 'Pebrero', 'Marso', 'Abril', 'Mayo', 'Hunyo', 'Hulyo', 'Agosto', 'Setyembre', 'Oktubre', 'Nobyembre', 'Disyembre'];
const formatDate = (d) => `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
const isoDay = (d) => d.toISOString().slice(0, 10);

const amountText = (b) => {
  if (!b.maxAmount) return null;
  return `Hanggang ₱${b.maxAmount.toLocaleString()}${b.monthlyBenefit ? ' / buwan' : ''}`;
};

// The printable / exportable summary. Plain inline-friendly styling so it
// renders the same as an image, on paper and on screen.
const Summary = ({ benefits, checkedAt, qr, innerRef }) => (
  <div ref={innerRef} id="print-area" className="summary-sheet">
    <div className="summary-head">
      <div>
        <p className="summary-kicker"><BrandMark className="summary-mark" /> Tabang · Gabay sa mga benepisyo</p>
        <h1 className="summary-title">Ang mga benepisyong puwede sa iyo</h1>
        <p className="summary-date">Na-check noong {formatDate(checkedAt)}</p>
      </div>
      <div className="summary-count">
        <span>{benefits.length}</span>
        <small>programa</small>
      </div>
    </div>

    <ol className="summary-list">
      {benefits.map((b, i) => (
        <li key={b.id} className="summary-item">
          <div className="summary-item-head">
            <span className="summary-num">{i + 1}</span>
            <div className="summary-item-title">
              <p className="summary-name">{b.name}</p>
              <p className="summary-agency">
                {b.agency}
                {amountText(b) && <span className="summary-amount"> · {amountText(b)}</span>}
              </p>
            </div>
          </div>
          {b.documents?.length > 0 && (
            <div className="summary-block">
              <p className="summary-label">Dalhin</p>
              <ul className="summary-docs">
                {b.documents.map((d) => (
                  <li key={d}><span className="summary-box" />{d}</li>
                ))}
              </ul>
            </div>
          )}
          {(b.howToApply || b.contact) && (
            <div className="summary-block">
              <p className="summary-label">Saan mag-apply</p>
              {b.howToApply && <p className="summary-text">{b.howToApply}</p>}
              {b.contact && <p className="summary-text summary-contact">{b.contact}</p>}
            </div>
          )}
        </li>
      ))}
    </ol>

    <div className="summary-foot">
      {qr && <img src={qr} alt="QR code ng Tabang" className="summary-qr" />}
      <div className="summary-foot-text">
        <p className="summary-foot-strong">I-scan para buksan ulit ang Tabang</p>
        <p>Gabay lamang ito. Ang opisina pa rin ang magpapasya kung aprubado ka.</p>
        <div className="summary-brand">
          <AvaLogo tone="ink" className="summary-ava" />
          <span>Gawa ng AVA Solutions PH · facebook.com/avasolutionsph</span>
        </div>
      </div>
    </div>
  </div>
);

const SaveResults = ({ results }) => {
  const sheetRef = useRef(null);
  const [qr, setQr] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  const eligible = (results?.benefits || []).filter((b) => b.isEligible);
  const checkedAt = results?.checkedAt ? new Date(results.checkedAt) : new Date();
  const fileName = `tabang-resulta-${isoDay(checkedAt)}.png`;
  const canShareFiles = typeof navigator !== 'undefined' && !!navigator.canShare;

  useEffect(() => {
    QRCode.toDataURL(window.location.origin, { margin: 1, width: 240, color: { dark: '#17191C', light: '#FFFFFF' } })
      .then(setQr)
      .catch(() => setQr(''));
  }, []);

  const makeImage = async () => {
    const node = sheetRef.current;
    const opts = { pixelRatio: 2, backgroundColor: '#FFFFFF', cacheBust: true };
    try {
      return await toBlob(node, opts);
    } catch {
      // Offline or font fetch blocked: render with the system font instead.
      return toBlob(node, { ...opts, skipFonts: true });
    }
  };

  const saveImage = async () => {
    setBusy(true);
    setNote('');
    try {
      const blob = await makeImage();
      if (!blob) throw new Error('no image');
      const file = new File([blob], fileName, { type: 'image/png' });

      if (canShareFiles && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: 'Resulta ko sa Tabang' });
          track('save_image');
          setNote('Na-share na. Puwede mo itong i-save sa Gallery o ipadala sa Messenger.');
          return;
        } catch (err) {
          if (err?.name === 'AbortError') return; // user closed the share sheet
        }
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      track('save_image');
      setNote('Na-download ang larawan. Hanapin sa Downloads o Gallery.');
    } catch {
      setNote('Hindi nagawa ang larawan. Subukan ang "I-print / PDF" sa ibaba.');
    } finally {
      setBusy(false);
    }
  };

  if (eligible.length === 0) return null;

  return (
    <div className="bg-white border border-line rounded-2xl p-4 space-y-3">
      <div>
        <p className="font-semibold text-foreground">I-save ang resulta</p>
        <p className="text-sm text-muted">
          Buod ng {eligible.length} benepisyo, kasama ang mga dokumentong dadalhin at saan mag-apply.
          Sa phone mo lang ito gagawin.
        </p>
      </div>
      <div className="grid sm:grid-cols-2 gap-2">
        <button
          onClick={saveImage}
          disabled={busy}
          className="flex items-center justify-center gap-2 px-4 py-3.5 bg-primary-500 hover:bg-primary-600 text-white font-semibold rounded-xl active:scale-[0.98] transition disabled:opacity-60"
        >
          {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : canShareFiles ? <Share2 className="w-5 h-5" /> : <Download className="w-5 h-5" />}
          {busy ? 'Ginagawa...' : 'I-save bilang larawan'}
        </button>
        <button
          onClick={() => {
            track('save_pdf');
            window.print();
          }}
          className="flex items-center justify-center gap-2 px-4 py-3.5 bg-white border border-line text-foreground font-semibold rounded-xl hover:border-primary-200 active:scale-[0.98] transition"
        >
          <Printer className="w-5 h-5" />
          I-print / PDF
        </button>
      </div>
      {note && <p className="text-xs text-muted">{note}</p>}

      {/* Off-screen copy used for the image and for printing (outside #root so print shows only this) */}
      {createPortal(
        <div className="summary-offscreen" aria-hidden="true">
          <Summary benefits={eligible} checkedAt={checkedAt} qr={qr} innerRef={sheetRef} />
        </div>,
        document.body
      )}
    </div>
  );
};

export default SaveResults;
