import { useNavigate } from 'react-router-dom';
import { CATEGORY_STYLES } from '../utils/categories';

export function CategoryBadge({ category }) {
  const style = CATEGORY_STYLES[category] || CATEGORY_STYLES['Other'];
  const Icon = style.icon;
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-label text-label-sm shrink-0 ${style.pillClass}`}>
      <Icon size={12} aria-hidden="true" />
      <span>{category}</span>
    </span>
  );
}

export default function RecordCard({ record }) {
  const navigate = useNavigate();
  const isAllergy = record.category === 'Allergy Record';
  const date = new Date(record.recordDate).toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => navigate(`/records/${record._id}`)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          navigate(`/records/${record._id}`);
        }
      }}
      className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-md flex flex-col justify-between gap-gutter-sm hover:border-primary hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change cursor-pointer h-full"
    >
      <div className="flex flex-col gap-gutter-xs">
        <div className="flex items-center justify-between gap-gutter-xs">
          <CategoryBadge category={record.category} />
          <span className="font-mono text-mono-md text-on-surface-variant tabular-nums shrink-0">
            {date}
          </span>
        </div>

        <h3 className="font-headline text-title-md text-on-surface line-clamp-2 mt-1">
          {record.title}
        </h3>

        {(record.doctorName || record.hospitalName) && (
          <p className="font-body text-body-sm text-on-surface-variant truncate">
            {record.doctorName && `Dr. ${record.doctorName}`}
            {record.doctorName && record.hospitalName && ' · '}
            {record.hospitalName}
          </p>
        )}

        {record.aiSummary && (
          <p className="font-body text-body-sm text-on-surface-variant line-clamp-2 mt-0.5">
            {record.aiSummary}
          </p>
        )}
      </div>

      {record.aiTags?.length > 0 && (
        <div className="flex flex-wrap gap-gutter-xs pt-gutter-xs border-t border-outline-variant">
          {record.aiTags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                isAllergy
                  ? 'bg-error-container text-on-error-container'
                  : 'bg-ai-indigo-container text-on-ai-indigo-container'
              }`}
            >
              #{tag}
            </span>
          ))}
        </div>
      )}
    </article>
  );
}
