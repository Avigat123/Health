import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Sparkles, GitBranch } from 'lucide-react';
import api from '../services/api';
import { CategoryBadge } from '../components/RecordCard';
import { CATEGORY_STYLES } from '../utils/categories';

export default function TimelinePage() {
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedIds, setExpandedIds] = useState({});

  useEffect(() => {
    const fetchTimeline = async () => {
      try {
        const { data } = await api.get('/ai/timeline');
        const items = data.timeline || [];
        setTimeline(items);
        if (items.length > 0) {
          setExpandedIds({ [items[0]._id]: true });
        }
      } catch {
        // Handled via empty state
      }
      setLoading(false);
    };
    fetchTimeline();
  }, []);

  const toggleSummary = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <main className="flex-1 min-w-0 px-gutter-md md:px-gutter-xl py-gutter-lg pb-24 lg:pb-gutter-xl max-w-5xl w-full mx-auto flex flex-col gap-gutter-lg">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-on-surface">Medical Timeline</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Chronological history of visits, lab tests, prescriptions, and imaging.
          </p>
        </div>

        <Link
          to="/upload"
          className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2.5 rounded bg-primary text-on-primary hover:bg-primary-container font-label text-label-lg w-fit transition-colors duration-state-change"
        >
          <Plus size={17} aria-hidden="true" />
          <span>Add Entry</span>
        </Link>
      </header>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="spinner" />
        </div>
      ) : timeline.length === 0 ? (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
          <span className="w-12 h-12 rounded-full bg-primary-95 text-primary flex items-center justify-center">
            <GitBranch size={22} aria-hidden="true" />
          </span>
          <h2 className="font-headline text-title-lg text-on-surface">No timeline entries yet</h2>
          <p className="font-body text-body-md text-on-surface-variant">
            Upload your first medical record to start building your chronological timeline.
          </p>
          <Link
            to="/upload"
            className="mt-2 inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-2.5 rounded bg-primary text-on-primary hover:bg-primary-container font-label text-label-lg transition-colors duration-state-change"
          >
            <Plus size={16} aria-hidden="true" />
            <span>Upload First Record</span>
          </Link>
        </div>
      ) : (
        <section
          aria-label="Chronological medical events"
          className="relative pl-6 border-l-2 border-outline-variant flex flex-col gap-gutter-lg"
        >
          {timeline.map((r) => {
            const meta = CATEGORY_STYLES[r.category] || CATEGORY_STYLES['Other'];
            const isOpen = !!expandedIds[r._id];
            const formattedDate = new Date(r.recordDate).toLocaleDateString('en-US', {
              month: 'short',
              day: '2-digit',
              year: 'numeric',
            });

            return (
              <article
                key={r._id}
                className="relative bg-surface-container-lowest border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-sm"
              >
                <span
                  className={`absolute -left-[33px] top-6 w-4 h-4 rounded-full border-4 border-surface ${meta.dotClass}`}
                  aria-hidden="true"
                />

                <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    <span className="font-mono text-mono-md text-primary tabular-nums">
                      {formattedDate}
                    </span>
                    <CategoryBadge category={r.category} />
                  </div>

                  {r.aiSummary && (
                    <button
                      type="button"
                      onClick={() => toggleSummary(r._id)}
                      className="inline-flex items-center gap-1 font-label text-label-md text-ai-indigo hover:underline"
                    >
                      <Sparkles size={15} aria-hidden="true" />
                      <span>{isOpen ? 'Hide AI Summary' : 'AI Summary'}</span>
                    </button>
                  )}
                </div>

                <Link
                  to={`/records/${r._id}`}
                  className="font-headline text-title-lg text-on-surface hover:text-primary transition-colors w-fit"
                >
                  {r.title}
                </Link>

                {(r.doctorName || r.hospitalName) && (
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {r.doctorName && `Dr. ${r.doctorName}`}
                    {r.doctorName && r.hospitalName && ' · '}
                    {r.hospitalName}
                  </p>
                )}

                {r.aiSummary && isOpen && (
                  <div className="bg-ai-indigo-container rounded-lg p-gutter-md font-body text-body-md text-on-ai-indigo-container">
                    <p>{r.aiSummary}</p>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
