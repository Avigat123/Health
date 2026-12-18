import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Plus, QrCode, FolderSearch, SlidersHorizontal } from 'lucide-react';
import api from '../services/api';
import RecordCard from '../components/RecordCard';
import ChatBot from '../components/ChatBot';
import ShareModal from '../components/ShareModal';

const CATEGORIES = [
  'All',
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

const SORT_OPTIONS = [
  { value: '-recordDate', label: 'Newest First' },
  { value: 'recordDate', label: 'Oldest First' },
  { value: '-createdAt', label: 'Recently Added' },
];

export default function RecordsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialCat = searchParams.get('category');
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(
    initialCat && CATEGORIES.includes(initialCat) ? initialCat : 'All'
  );
  const [sort, setSort] = useState('-recordDate');
  const [total, setTotal] = useState(0);
  const [shareOpen, setShareOpen] = useState(false);

  useEffect(() => {
    const fetchRecords = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ category, sort, limit: 50 });
        if (search) params.set('search', search);
        const { data } = await api.get(`/records?${params}`);
        setRecords(data.records || []);
        setTotal(data.total || 0);
      } catch {
        // Error toast handled globally or ignored
      }
      setLoading(false);
    };

    const timer = setTimeout(fetchRecords, 300);
    return () => clearTimeout(timer);
  }, [search, category, sort]);

  return (
    <main className="flex-1 min-w-0 px-gutter-md md:px-gutter-xl py-gutter-lg pb-24 lg:pb-gutter-xl max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-on-surface">Records Repository</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Search and filter across{' '}
            <span className="tabular-nums font-medium text-on-surface">{total}</span>{' '}
            encrypted medical record{total === 1 ? '' : 's'}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => setShareOpen(true)}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container-low transition-colors duration-state-change"
          >
            <QrCode size={17} aria-hidden="true" />
            <span className="font-label text-label-lg">Share Records</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/upload')}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-primary text-on-primary hover:bg-primary-container transition-colors duration-state-change"
          >
            <Plus size={17} aria-hidden="true" />
            <span className="font-label text-label-lg">Upload Record</span>
          </button>
        </div>
      </header>

      {/* Search & Filter Controls */}
      <section aria-label="Search and filter records" className="flex flex-col gap-gutter-md">
        <label className="relative flex items-center w-full">
          <Search
            size={18}
            className="text-on-surface-variant absolute left-3.5 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="records-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, doctor, hospital, diagnosis, or #tags..."
            className="w-full pl-11 pr-4 py-3 rounded-lg bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-on-surface-variant font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
        </label>

        {/* 10 Category Filter Pills + All */}
        <div
          className="flex flex-wrap items-center gap-gutter-xs"
          role="group"
          aria-label="Filter by medical category"
        >
          {CATEGORIES.map((c) => {
            const active = category === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`px-3 py-1.5 rounded-full font-label text-label-md transition-colors duration-state-change ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:border-primary'
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>

        {/* Sort Controls */}
        <div className="flex flex-wrap items-center gap-gutter-xs">
          <span className="inline-flex items-center gap-1 font-label text-label-md text-on-surface-variant mr-1">
            <SlidersHorizontal size={14} aria-hidden="true" />
            Sort:
          </span>
          {SORT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setSort(opt.value)}
              className={`px-3 py-1 rounded-full font-label text-label-sm transition-colors duration-state-change ${
                sort === opt.value
                  ? 'bg-primary-95 text-primary-20'
                  : 'bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:border-primary'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      {/* Responsive Record Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-md">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-md h-36 flex flex-col justify-between"
            >
              <div className="flex justify-between">
                <div className="shimmer h-5 w-24" />
                <div className="shimmer h-4 w-20" />
              </div>
              <div className="shimmer h-5 w-3/4" />
              <div className="shimmer h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : records.length > 0 ? (
        <section
          aria-label="Medical records"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-md items-stretch"
        >
          {records.map((r) => (
            <RecordCard key={r._id} record={r} />
          ))}
        </section>
      ) : (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
          <span className="w-12 h-12 rounded-full bg-surface-container text-on-surface-variant flex items-center justify-center">
            <FolderSearch size={24} aria-hidden="true" />
          </span>
          <h2 className="font-headline text-title-lg text-on-surface">No records found</h2>
          <p className="font-body text-body-md text-on-surface-variant">
            {search || category !== 'All'
              ? 'Try adjusting your search query or category filter.'
              : 'Upload your first medical record to get started.'}
          </p>
          {!search && category === 'All' && (
            <button
              type="button"
              onClick={() => navigate('/upload')}
              className="mt-2 inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-2.5 rounded bg-primary text-on-primary hover:bg-primary-container font-label text-label-lg transition-colors duration-state-change"
            >
              <Plus size={16} aria-hidden="true" />
              <span>Upload First Record</span>
            </button>
          )}
        </div>
      )}

      {shareOpen && <ShareModal records={records} onClose={() => setShareOpen(false)} />}
      <ChatBot recordCount={total} />
    </main>
  );
}
