import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft, ExternalLink, Trash2, Sparkles, QrCode,
  RefreshCw, FileText, Loader2
} from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { CategoryBadge } from '../components/RecordCard';
import ShareModal from '../components/ShareModal';

const IMAGE_EXT = /\.(jpg|jpeg|png|webp|gif)(\?.*)?$/i;
const PDF_EXT = /\.pdf(\?.*)?$/i;

const isImageFile = (record) =>
  record.fileType === 'image' ||
  IMAGE_EXT.test(record.fileUrl || '') ||
  IMAGE_EXT.test(record.title || '');

const isPdfFile = (record) =>
  record.fileType === 'pdf' ||
  PDF_EXT.test(record.fileUrl || '') ||
  PDF_EXT.test(record.title || '');

export default function RecordDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  useEffect(() => {
    const fetchRecord = async () => {
      try {
        const { data } = await api.get(`/records/${id}`);
        setRecord(data);
      } catch {
        toast.error('Record not found');
        navigate('/records');
      }
      setLoading(false);
    };
    fetchRecord();
  }, [id, navigate]);

  const handleRegenerate = async () => {
    setRegenerating(true);
    try {
      const { data } = await api.post(`/records/${id}/regenerate-ai`);
      setRecord(data);
      toast.success('AI analysis refreshed!');
    } catch {
      toast.error('Failed to regenerate');
    }
    setRegenerating(false);
  };

  const handleDelete = async () => {
    if (!confirm('Delete this record? This cannot be undone.')) return;
    setDeleting(true);
    try {
      await api.delete(`/records/${id}`);
      toast.success('Record deleted');
      navigate('/records');
    } catch {
      toast.error('Failed to delete');
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <main className="flex-1 flex items-center justify-center min-h-[60vh]">
        <div className="spinner" />
      </main>
    );
  }

  if (!record) return null;

  const shortDate = new Date(record.recordDate).toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
  const longDate = new Date(record.recordDate).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <main className="flex-1 min-w-0 px-gutter-md md:px-gutter-xl py-gutter-lg pb-24 lg:pb-gutter-xl max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
      {/* Contextual Detail Header */}
      <header className="flex flex-col gap-gutter-md pb-gutter-md border-b border-outline-variant">
        <Link
          to="/records"
          className="hidden lg:inline-flex items-center gap-gutter-xs font-label text-label-md text-primary hover:underline w-fit"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to Records</span>
        </Link>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs min-w-0">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <CategoryBadge category={record.category} />
              <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                {shortDate}
              </span>
            </div>
            <h1 className="font-headline text-headline-lg text-on-surface break-words">
              {record.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2.5 rounded bg-primary text-on-primary hover:bg-primary-container transition-colors duration-state-change"
            >
              <QrCode size={17} aria-hidden="true" />
              <span className="font-label text-label-lg">Share</span>
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2.5 rounded bg-surface-container-lowest text-error border border-error/40 hover:bg-error-container disabled:opacity-60 transition-colors duration-state-change"
            >
              {deleting ? (
                <Loader2 size={17} className="animate-spin" aria-hidden="true" />
              ) : (
                <Trash2 size={17} aria-hidden="true" />
              )}
              <span className="font-label text-label-lg">Delete</span>
            </button>
          </div>
        </div>
      </header>

      {/* 12-Column Detail Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Left 7 cols: Gemini AI Analysis + Metadata Grid */}
        <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
          {/* Highlighted Gemini AI Analysis Card */}
          <section
            aria-label="Gemini AI Analysis"
            className="bg-ai-indigo-container border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm text-on-ai-indigo-container">
                <Sparkles size={19} aria-hidden="true" />
                <h2 className="font-headline text-title-lg">Gemini AI Analysis</h2>
              </div>
              <button
                type="button"
                onClick={handleRegenerate}
                disabled={regenerating}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-surface-container-lowest text-ai-indigo hover:bg-surface-container-low disabled:opacity-60 font-label text-label-md transition-colors duration-state-change"
              >
                {regenerating ? (
                  <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                ) : (
                  <RefreshCw size={14} aria-hidden="true" />
                )}
                <span>Refresh</span>
              </button>
            </div>

            {record.aiSummary ? (
              <p className="font-body text-body-md text-on-ai-indigo-container text-pretty">
                {record.aiSummary}
              </p>
            ) : (
              <p className="font-body text-body-md text-on-ai-indigo-container/80 italic">
                No AI summary available yet. Click Refresh to generate one with Gemini AI.
              </p>
            )}

            {record.aiTags?.length > 0 && (
              <div className="flex flex-wrap gap-gutter-xs">
                {record.aiTags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-0.5 rounded-full bg-surface-container-lowest text-on-ai-indigo-container font-label text-label-sm"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* Record Details Metadata Grid */}
          <section
            aria-label="Record details"
            className="bg-surface-container-lowest border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md"
          >
            <h2 className="font-headline text-title-lg text-on-surface">Record Details</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <div className="flex flex-col gap-0.5">
                <dt className="font-label text-label-sm text-on-surface-variant">Record Date</dt>
                <dd className="font-body text-body-md text-on-surface tabular-nums">{longDate}</dd>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="font-label text-label-sm text-on-surface-variant">Doctor</dt>
                <dd className="font-body text-body-md text-on-surface">
                  {record.doctorName || '—'}
                </dd>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="font-label text-label-sm text-on-surface-variant">
                  Hospital / Clinic
                </dt>
                <dd className="font-body text-body-md text-on-surface">
                  {record.hospitalName || '—'}
                </dd>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="font-label text-label-sm text-on-surface-variant">Diagnosis</dt>
                <dd className="font-body text-body-md text-on-surface">
                  {record.diagnosis || '—'}
                </dd>
              </div>
              {record.notes && (
                <div className="sm:col-span-2 flex flex-col gap-0.5 pt-gutter-sm border-t border-outline-variant">
                  <dt className="font-label text-label-sm text-on-surface-variant">Notes</dt>
                  <dd className="font-body text-body-md text-on-surface-variant text-pretty">
                    {record.notes}
                  </dd>
                </div>
              )}
            </dl>
          </section>
        </div>

        {/* Right 5 cols: Document Preview Panel */}
        <aside className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-title-lg text-on-surface">Document Preview</h2>
            <a
              href={record.fileUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-label text-label-md text-primary hover:underline"
            >
              <span>Open</span>
              <ExternalLink size={13} aria-hidden="true" />
            </a>
          </div>

          {isImageFile(record) ? (
            <div className="flex flex-col gap-gutter-sm">
              <img
                src={record.fileUrl}
                alt={record.title}
                className="w-full rounded-lg border border-outline-variant bg-surface-container-low object-contain max-h-[460px]"
              />
              <a
                href={record.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2 rounded bg-surface-container-low border border-outline-variant text-on-surface hover:border-primary font-label text-label-md transition-colors"
              >
                <ExternalLink size={15} aria-hidden="true" />
                <span>Open Full Resolution</span>
              </a>
            </div>
          ) : (
            <div className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-lg flex flex-col items-center text-center gap-gutter-md">
              <span className="w-14 h-14 rounded-xl bg-primary-95 text-primary flex items-center justify-center">
                <FileText size={28} aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-gutter-xs min-w-0 w-full">
                <p className="font-label text-label-lg text-on-surface truncate">
                  {record.title}
                </p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {isPdfFile(record) ? 'PDF Document · Encrypted cloud file' : 'Medical Document'}
                </p>
              </div>
              <a
                href={record.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2.5 rounded bg-primary text-on-primary hover:bg-primary-container font-label text-label-lg transition-colors duration-state-change"
              >
                <ExternalLink size={16} aria-hidden="true" />
                <span>{isPdfFile(record) ? 'Open / View PDF' : 'Open File'}</span>
              </a>
            </div>
          )}
        </aside>
      </div>

      {shareOpen && (
        <ShareModal
          records={[record]}
          initialSelectedIds={[record._id]}
          onClose={() => setShareOpen(false)}
        />
      )}
    </main>
  );
}
