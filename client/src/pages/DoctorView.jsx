import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  AlertTriangle, Clock, MessageSquare, ExternalLink
} from 'lucide-react';
import api from '../services/api';
import { CategoryBadge } from '../components/RecordCard';
import BrandLogo from '../components/BrandLogo';

export default function DoctorView() {
  const { token } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchShared = async () => {
      try {
        const { data: res } = await api.get(`/share/access/${token}`);
        setData(res);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to access records');
      }
      setLoading(false);
    };
    fetchShared();
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="spinner" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface p-gutter-md">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl max-w-md w-full p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
          <span className="w-12 h-12 rounded-full bg-error-container text-error flex items-center justify-center">
            <AlertTriangle size={24} aria-hidden="true" />
          </span>
          <h1 className="font-headline text-headline-sm text-on-surface">Access Denied</h1>
          <p className="font-body text-body-md text-on-surface-variant">{error}</p>
        </div>
      </div>
    );
  }

  const { records, patient, share } = data;
  const allergies = patient?.allergies || [];
  const meds = patient?.currentMedications || [];

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* Zero-Login Clinical Header */}
      <header className="sticky top-0 z-30 bg-surface-container-lowest border-b border-outline-variant">
        <div className="max-w-5xl mx-auto px-gutter-md md:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
          <BrandLogo subtitle="Read-only shared access" />

          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-tertiary-95 text-tertiary-20">
            <Clock size={14} aria-hidden="true" />
            <span className="font-mono text-mono-md tabular-nums">
              Expires: {new Date(share.expiresAt).toLocaleString()}
            </span>
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-lg flex flex-col gap-gutter-lg">
        {/* Prominent Red Emergency Summary Banner */}
        <section
          aria-label="Emergency medical summary"
          className="bg-error-container border border-error/40 rounded-xl p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <span className="w-10 h-10 rounded-md bg-error text-on-error flex items-center justify-center shrink-0">
                <AlertTriangle size={19} aria-hidden="true" />
              </span>
              <div>
                <h1 className="font-headline text-headline-sm text-on-error-container">
                  {patient?.name || 'Patient'} · Emergency Summary
                </h1>
                {patient?.emergencyContacts?.length > 0 && (
                  <p className="font-body text-body-sm text-on-error-container">
                    Emergency Contact:{' '}
                    {patient.emergencyContacts
                      .map((c) => `${c.name} (${c.relation}) · ${c.phone}`)
                      .join(' | ')}
                  </p>
                )}
              </div>
            </div>

            <span className="px-4 py-1.5 rounded-lg bg-error text-on-error font-headline text-title-lg">
              Blood: {patient?.bloodGroup || '—'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            <div className="bg-surface-container-lowest rounded-lg p-gutter-md flex flex-col gap-1">
              <span className="font-label text-label-sm text-error">Allergies</span>
              <p className="font-body text-body-md text-on-surface">
                {allergies.length > 0 ? allergies.join(', ') : 'None listed'}
              </p>
            </div>
            <div className="bg-surface-container-lowest rounded-lg p-gutter-md flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface-variant">
                Current Medications
              </span>
              <p className="font-body text-body-md text-on-surface">
                {meds.length > 0 ? meds.join(', ') : 'None listed'}
              </p>
            </div>
          </div>
        </section>

        {/* Optional Patient Note Callout */}
        {share.doctorNote && (
          <section
            aria-label="Patient note"
            className="bg-primary-95 border border-outline-variant rounded-xl p-gutter-md flex items-start gap-gutter-sm"
          >
            <MessageSquare
              size={19}
              className="text-primary shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <p className="font-label text-label-md text-primary-20">
                Note from {patient?.name || 'Patient'}
              </p>
              <p className="font-body text-body-md text-primary-20 text-pretty">
                {share.doctorNote}
              </p>
            </div>
          </section>
        )}

        {/* Shared Medical Records List */}
        <section aria-label="Shared medical records" className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="font-headline text-headline-sm text-on-surface text-balance tabular-nums">
              Shared Medical Records ({records.length})
            </h2>
            <span className="font-mono text-mono-md text-on-surface-variant">
              Token: {token.slice(0, 8)}...
            </span>
          </div>

          {records.length > 0 ? (
            <div className="flex flex-col gap-gutter-sm">
              {records.map((r) => {
                const dateStr = new Date(r.recordDate).toLocaleDateString('en-US', {
                  month: 'short',
                  day: '2-digit',
                  year: 'numeric',
                });

                return (
                  <article
                    key={r._id}
                    className="bg-surface-container-lowest border border-outline-variant rounded-xl p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-md"
                  >
                    <div className="flex flex-col gap-gutter-xs flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-gutter-sm">
                        <CategoryBadge category={r.category} />
                        <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                          {dateStr}
                        </span>
                      </div>
                      <h3 className="font-headline text-title-lg text-on-surface">
                        {r.title}
                      </h3>
                      {(r.doctorName || r.hospitalName) && (
                        <p className="font-body text-body-sm text-on-surface-variant">
                          {r.doctorName && `Dr. ${r.doctorName}`}
                          {r.doctorName && r.hospitalName && ' · '}
                          {r.hospitalName}
                        </p>
                      )}
                      {r.aiSummary && (
                        <p className="font-body text-body-md text-on-surface-variant text-pretty mt-1">
                          {r.aiSummary}
                        </p>
                      )}
                      {r.aiTags?.length > 0 && (
                        <div className="flex flex-wrap gap-gutter-xs mt-1">
                          {r.aiTags.map((t) => (
                            <span
                              key={t}
                              className="px-2.5 py-0.5 rounded-full bg-ai-indigo-container text-on-ai-indigo-container font-label text-label-sm"
                            >
                              #{t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <a
                      href={r.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2 rounded bg-primary text-on-primary hover:bg-primary-container font-label text-label-md shrink-0 transition-colors duration-state-change"
                    >
                      <ExternalLink size={15} aria-hidden="true" />
                      <span>View File</span>
                    </a>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-gutter-xl text-center">
              <p className="font-body text-body-md text-on-surface-variant">
                No records shared in this link.
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
