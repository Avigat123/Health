import { useState, useEffect } from 'react';
import { X, QrCode, Copy, Check, Loader2, ShieldCheck, Clock } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import api from '../services/api';
import toast from 'react-hot-toast';

const EXPIRY_OPTIONS = [1, 6, 24, 48, 72];

export default function ShareModal({ records: propRecords, initialSelectedIds = [], onClose }) {
  const [shareAll, setShareAll] = useState(initialSelectedIds.length === 0);
  const [availableRecords, setAvailableRecords] = useState(propRecords || []);
  const [selectedIds, setSelectedIds] = useState(initialSelectedIds);
  const [hours, setHours] = useState(24);
  const [maxUses, setMaxUses] = useState('');
  const [doctorNote, setDoctorNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!propRecords && !shareAll && availableRecords.length === 0) {
      setLoadingRecords(true);
      api
        .get('/records?limit=50')
        .then(({ data }) => setAvailableRecords(data.records || []))
        .catch(() => {})
        .finally(() => setLoadingRecords(false));
    }
  }, [propRecords, shareAll, availableRecords.length]);

  const toggleRecord = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleShare = async () => {
    if (!shareAll && selectedIds.length === 0) {
      toast.error('Please select at least one record to share');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/share/create', {
        shareAll,
        recordIds: shareAll ? [] : selectedIds,
        expiresInHours: hours,
        maxUses: maxUses ? Number(maxUses) : undefined,
        doctorNote,
      });
      setResult(data);
      toast.success('Share link and QR code generated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create share link');
    } finally {
      setLoading(false);
    }
  };

  const copyLink = () => {
    if (!result?.shareUrl) return;
    navigator.clipboard.writeText(result.shareUrl);
    setCopied(true);
    toast.success('Share link copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-xs flex items-center justify-center p-gutter-md overflow-y-auto"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-modal-title"
        className="w-full max-w-2xl bg-surface-container-lowest border border-outline-variant rounded-xl shadow-2xl overflow-hidden flex flex-col my-auto"
      >
        {/* Modal Header */}
        <header className="px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-9 h-9 rounded-md bg-primary-95 text-primary flex items-center justify-center shrink-0">
              <QrCode size={18} aria-hidden="true" />
            </span>
            <div>
              <h2 id="share-modal-title" className="font-headline text-title-lg text-on-surface">
                Share Records with Doctor
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Generate a zero-login, time-limited read-only link
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="w-9 h-9 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-colors duration-state-change"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        {/* Modal Body */}
        <div className="p-gutter-lg grid grid-cols-1 md:grid-cols-12 gap-gutter-lg items-start">
          {/* Configuration Controls (7 cols) */}
          <div className="md:col-span-7 flex flex-col gap-gutter-md">
            {/* Scope Toggle: All Records vs Selected Only */}
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Records to Share</span>
              <div className="grid grid-cols-2 p-1 rounded-lg bg-surface-container-low border border-outline-variant">
                <button
                  type="button"
                  onClick={() => setShareAll(true)}
                  className={`py-2 rounded-md font-label text-label-md transition-colors duration-state-change ${
                    shareAll
                      ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  All Records
                </button>
                <button
                  type="button"
                  onClick={() => setShareAll(false)}
                  className={`py-2 rounded-md font-label text-label-md transition-colors duration-state-change ${
                    !shareAll
                      ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  Selected Only {selectedIds.length > 0 ? `(${selectedIds.length})` : ''}
                </button>
              </div>
            </div>

            {/* Record Picker if Selected Only */}
            {!shareAll && (
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Select records to include
                </span>
                <div className="max-h-36 overflow-y-auto border border-outline-variant rounded-lg bg-surface-container-low p-2 flex flex-col gap-1">
                  {loadingRecords ? (
                    <div className="py-4 flex justify-center">
                      <Loader2 size={18} className="animate-spin text-primary" />
                    </div>
                  ) : availableRecords.length === 0 ? (
                    <p className="font-body text-body-sm text-on-surface-variant text-center py-2">
                      No records available to select.
                    </p>
                  ) : (
                    availableRecords.map((rec) => {
                      const checked = selectedIds.includes(rec._id);
                      return (
                        <label
                          key={rec._id}
                          className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-surface-container-lowest cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleRecord(rec._id)}
                            className="rounded border-outline-variant text-primary focus:ring-primary"
                          />
                          <span className="font-body text-body-sm text-on-surface truncate flex-1">
                            {rec.title}
                          </span>
                          <span className="font-label text-label-sm text-on-surface-variant shrink-0">
                            {rec.category}
                          </span>
                        </label>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* Expiry Duration Pills */}
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface flex items-center gap-1">
                <Clock size={14} className="text-on-surface-variant" aria-hidden="true" />
                Link Expiry Duration
              </span>
              <div className="flex flex-wrap gap-gutter-xs">
                {EXPIRY_OPTIONS.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setHours(h)}
                    className={`px-3 py-1.5 rounded-full font-label text-label-md transition-colors duration-state-change ${
                      hours === h
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:border-primary'
                    }`}
                  >
                    {h}h
                  </button>
                ))}
              </div>
            </div>

            {/* Optional Max Uses */}
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">
                Max Views (optional)
              </span>
              <input
                type="number"
                min="1"
                value={maxUses}
                onChange={(e) => setMaxUses(e.target.value)}
                placeholder="Unlimited until expiry"
                className="w-full px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-on-surface-variant font-body text-body-sm focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
              />
            </label>

            {/* Optional Note for Doctor */}
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">
                Optional Note for Doctor
              </span>
              <textarea
                rows={3}
                value={doctorNote}
                onChange={(e) => setDoctorNote(e.target.value)}
                placeholder="e.g. Sharing my recent blood work ahead of Friday's consultation..."
                className="w-full px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-on-surface-variant font-body text-body-sm focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 resize-none"
              />
            </label>

            <button
              type="button"
              onClick={handleShare}
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-2.5 rounded bg-primary text-on-primary hover:bg-primary-container disabled:opacity-60 font-label text-label-lg transition-colors duration-state-change"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <QrCode size={16} aria-hidden="true" />
                  <span>{result ? 'Regenerate Link & QR' : 'Generate Link & QR Code'}</span>
                </>
              )}
            </button>
          </div>

          {/* Scannable QR Code + Copyable Link Result (5 cols) */}
          <div className="md:col-span-5 bg-surface-container-low border border-outline-variant rounded-xl p-gutter-md flex flex-col items-center text-center gap-gutter-md h-full justify-center">
            {result ? (
              <>
                <div className="bg-surface-container-lowest p-3 rounded-lg border border-outline-variant">
                  <QRCodeSVG value={result.shareUrl} size={156} />
                </div>

                <div className="w-full flex flex-col gap-gutter-xs">
                  <span className="inline-flex items-center justify-center gap-1 font-mono text-mono-md text-tertiary tabular-nums">
                    <ShieldCheck size={15} aria-hidden="true" />
                    Active · Expires in {hours}h
                  </span>
                  <div className="w-full px-2.5 py-2 rounded bg-surface-container-lowest border border-outline-variant font-mono text-mono-md text-on-surface truncate">
                    {result.shareUrl}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={copyLink}
                  className="w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2 rounded bg-primary text-on-primary hover:bg-primary-container font-label text-label-md transition-colors duration-state-change"
                >
                  {copied ? (
                    <>
                      <Check size={16} aria-hidden="true" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy size={16} aria-hidden="true" />
                      <span>Copy Share Link</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full inline-flex items-center justify-center px-gutter-md py-2 rounded bg-surface-container-lowest border border-outline-variant text-on-surface hover:bg-surface-container font-label text-label-md transition-colors duration-state-change"
                >
                  Done
                </button>
              </>
            ) : (
              <div className="py-8 px-2 flex flex-col items-center gap-gutter-sm">
                <span className="w-14 h-14 rounded-xl bg-primary-95 text-primary flex items-center justify-center">
                  <QrCode size={28} aria-hidden="true" />
                </span>
                <h3 className="font-headline text-title-md text-on-surface">
                  Ready to Share
                </h3>
                <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                  Configure your access window and click <strong>Generate Link & QR Code</strong> to create a revocable clinical link.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
