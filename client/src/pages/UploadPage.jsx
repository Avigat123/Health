import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useNavigate } from 'react-router-dom';
import {
  CloudUpload, FileText, X, ShieldCheck, Loader2,
  Sparkles, ArrowRight, CheckCircle2, ArrowLeft, Lock, Tag
} from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { CategoryBadge } from '../components/RecordCard';

const CATEGORIES = [
  'Prescription',
  'Blood Test',
  'X-Ray',
  'MRI/CT Scan',
  'Vaccination',
  'Allergy Record',
  'Medical Certificate',
  'ECG',
  'Invoice',
  'Other',
];

export default function UploadPage() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [form, setForm] = useState({
    title: '',
    category: '',
    doctorName: '',
    hospitalName: '',
    recordDate: new Date().toISOString().split('T')[0],
    notes: '',
    diagnosis: '',
  });
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);

  const onDrop = useCallback((accepted) => {
    const f = accepted[0];
    if (!f) return;
    setFile(f);
    setForm((prev) => ({
      ...prev,
      title: f.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' '),
    }));
    if (f.type.startsWith('image/')) {
      setPreview(URL.createObjectURL(f));
    } else {
      setPreview(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxFiles: 1,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'], 'application/pdf': ['.pdf'] },
  });

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return toast.error('Please select a file');
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      Object.entries(form).forEach(([k, v]) => {
        if (v) fd.append(k, v);
      });
      const { data } = await api.post('/records/upload', fd);
      setResult(data);
      toast.success('Record uploaded and analyzed!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const reset = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    setForm({
      title: '',
      category: '',
      doctorName: '',
      hospitalName: '',
      recordDate: new Date().toISOString().split('T')[0],
      notes: '',
      diagnosis: '',
    });
  };

  return (
    <main className="flex-1 min-w-0 px-gutter-md md:px-gutter-xl py-gutter-lg pb-24 lg:pb-gutter-xl max-w-6xl w-full mx-auto flex flex-col gap-gutter-lg">
      {/* Header */}
      <header className="flex flex-col gap-gutter-xs">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-gutter-xs font-label text-label-md text-primary hover:underline w-fit mb-1"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back</span>
        </button>
        <h1 className="font-headline text-headline-lg text-on-surface">Upload Medical Record</h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Upload a lab report, prescription, or scan. Gemini AI will auto-detect the category and generate a plain-language summary.
        </p>
      </header>

      {/* Post-Upload AI Analysis Success State Card */}
      {result ? (
        <section
          aria-label="Upload success and AI summary"
          className="bg-surface-container-lowest border border-tertiary rounded-xl p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span className="w-10 h-10 rounded-full bg-tertiary-95 text-tertiary-20 flex items-center justify-center shrink-0">
                <ShieldCheck size={20} aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-headline text-title-lg text-on-surface">
                  Record Encrypted &amp; Analyzed
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Auto-detected category:{' '}
                  <strong className="text-primary">{result.category}</strong>
                </p>
              </div>
            </div>
            <CategoryBadge category={result.category} />
          </div>

          <div className="bg-ai-indigo-container rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-center gap-gutter-xs text-on-ai-indigo-container">
              <Sparkles size={16} aria-hidden="true" />
              <span className="font-label text-label-md">Gemini AI Summary</span>
            </div>
            {result.aiSummary && (
              <p className="font-body text-body-md text-on-ai-indigo-container text-pretty">
                {result.aiSummary}
              </p>
            )}
            {result.aiTags?.length > 0 && (
              <div className="flex flex-wrap gap-gutter-xs">
                {result.aiTags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-0.5 rounded-full bg-surface-container-lowest text-on-ai-indigo-container font-label text-label-sm"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-gutter-sm">
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center justify-center px-gutter-md py-2 rounded bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container-low font-label text-label-lg transition-colors duration-state-change"
            >
              Upload Another
            </button>
            <button
              type="button"
              onClick={() => navigate(`/records/${result._id}`)}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2 rounded bg-primary text-on-primary hover:bg-primary-container font-label text-label-lg transition-colors duration-state-change"
            >
              <span>View Record</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </section>
      ) : (
        /* Upload Form + Dropzone */
        <form
          onSubmit={handleUpload}
          className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start"
        >
          {/* Dropzone & AI Info Column (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-gutter-md">
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-xl p-gutter-xl min-h-[240px] flex flex-col items-center justify-center text-center gap-gutter-sm cursor-pointer transition-colors duration-state-change ${
                isDragActive
                  ? 'border-primary bg-primary-95/40'
                  : 'border-outline-variant hover:border-primary bg-surface-container-lowest'
              }`}
            >
              <input {...getInputProps()} id="file-upload" />
              <span className="w-14 h-14 rounded-full bg-primary-95 text-primary flex items-center justify-center">
                <CloudUpload size={26} aria-hidden="true" />
              </span>
              <p className="font-label text-label-lg text-on-surface">
                {isDragActive ? 'Drop file here!' : 'Drop file here or browse'}
              </p>
              <p className="font-body text-body-sm text-on-surface-variant">
                PDF, JPG, PNG, WEBP up to 20MB
              </p>
              <span className="mt-1 px-3 py-1 rounded-full bg-surface-container-low border border-outline-variant font-label text-label-sm text-primary">
                Select Document
              </span>
            </div>

            {/* Selected File Preview Card */}
            {file && (
              <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
                {preview && (
                  <img
                    src={preview}
                    alt="Selected record preview"
                    className="w-full max-h-48 object-contain rounded border border-outline-variant bg-surface-container-low"
                  />
                )}
                <div className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <span className="w-10 h-10 rounded-md bg-primary-95 text-primary flex items-center justify-center shrink-0">
                      <FileText size={18} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-label text-label-md text-on-surface truncate">
                        {file.name}
                      </p>
                      <p className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                        {(file.size / 1024 / 1024).toFixed(2)} MB · Ready
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <CheckCircle2 size={18} className="text-tertiary" aria-hidden="true" />
                    <button
                      type="button"
                      aria-label="Remove file"
                      onClick={() => {
                        setFile(null);
                        setPreview(null);
                      }}
                      className="w-7 h-7 rounded flex items-center justify-center text-on-surface-variant hover:bg-error-container hover:text-on-error-container transition-colors"
                    >
                      <X size={15} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* What happens after upload? */}
            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-gutter-md flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-title-md text-on-surface">
                Automated Vault Processing
              </h2>
              <div className="flex flex-col gap-gutter-sm">
                <div className="flex items-start gap-gutter-sm">
                  <span className="w-8 h-8 rounded-md bg-ai-indigo-container text-ai-indigo flex items-center justify-center shrink-0">
                    <Sparkles size={15} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-label text-label-md text-on-surface">
                      Gemini AI Classification
                    </p>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      Automatically detects record type and writes a patient-friendly summary.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-gutter-sm">
                  <span className="w-8 h-8 rounded-md bg-primary-95 text-primary flex items-center justify-center shrink-0">
                    <Tag size={15} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-label text-label-md text-on-surface">
                      Smart Clinical Tags
                    </p>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      Extracts searchable #tags for instant filtering across visits.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-gutter-sm">
                  <span className="w-8 h-8 rounded-md bg-tertiary-95 text-tertiary-20 flex items-center justify-center shrink-0">
                    <Lock size={15} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-label text-label-md text-on-surface">
                      Private Cloud Storage
                    </p>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      Stored securely in your encrypted locker; only you control sharing.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Metadata Form (7 cols) */}
          <div className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Title</span>
              <input
                type="text"
                placeholder="e.g., Annual Lipid & Thyroid Panel"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-on-surface-variant font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Category</span>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                >
                  <option value="">AI will auto-detect</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Record Date</span>
                <input
                  type="date"
                  value={form.recordDate}
                  onChange={(e) => setForm({ ...form, recordDate: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Doctor Name</span>
                <input
                  type="text"
                  placeholder="Dr. Elena Rostova"
                  value={form.doctorName}
                  onChange={(e) => setForm({ ...form, doctorName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-on-surface-variant font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Hospital / Clinic</span>
                <input
                  type="text"
                  placeholder="Mercy General Hospital"
                  value={form.hospitalName}
                  onChange={(e) => setForm({ ...form, hospitalName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-on-surface-variant font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">
                Diagnosis (optional)
              </span>
              <input
                type="text"
                placeholder="e.g., Routine Preventive Screening"
                value={form.diagnosis}
                onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-on-surface-variant font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Notes (optional)</span>
              <textarea
                rows={3}
                placeholder="Optional symptoms, fasting status, or follow-up instructions..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-on-surface-variant font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none resize-none"
              />
            </label>

            <button
              type="submit"
              disabled={uploading || !file}
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-primary text-on-primary hover:bg-primary-container disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
            >
              {uploading ? (
                <>
                  <Loader2 size={18} className="animate-spin" aria-hidden="true" />
                  <span className="font-label text-label-lg">Uploading &amp; Analyzing...</span>
                </>
              ) : (
                <>
                  <Sparkles size={17} aria-hidden="true" />
                  <span className="font-label text-label-lg">
                    Upload &amp; Analyze with Gemini AI
                  </span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </main>
  );
}
