import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Plus, QrCode, FolderHeart, Droplet, FileText, Scan,
  Activity, Syringe, AlertCircle, Award, Heart, Sparkles,
  MessageSquare, AlertTriangle, FileUp, Receipt, File, ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import RecordCard from '../components/RecordCard';
import ChatBot from '../components/ChatBot';
import ShareModal from '../components/ShareModal';

const CATEGORY_META = {
  'Prescription':        { icon: FileText,     bg: 'bg-tertiary-95',               text: 'text-tertiary-20',              bar: 'bg-tertiary' },
  'Blood Test':          { icon: Droplet,      bg: 'bg-cyan-accent-container',     text: 'text-on-cyan-accent-container', bar: 'bg-primary' },
  'X-Ray':               { icon: Scan,         bg: 'bg-ai-indigo-container',       text: 'text-on-ai-indigo-container',   bar: 'bg-ai-indigo' },
  'MRI/CT Scan':         { icon: Activity,     bg: 'bg-ai-indigo-container',       text: 'text-on-ai-indigo-container',   bar: 'bg-ai-indigo' },
  'Vaccination':         { icon: Syringe,      bg: 'bg-tertiary-95',               text: 'text-tertiary-20',              bar: 'bg-tertiary' },
  'Allergy Record':      { icon: AlertCircle,  bg: 'bg-error-container',           text: 'text-on-error-container',       bar: 'bg-error' },
  'Medical Certificate': { icon: Award,        bg: 'bg-primary-95',                text: 'text-primary-20',               bar: 'bg-primary' },
  'ECG':                 { icon: Heart,        bg: 'bg-primary-95',                text: 'text-primary-20',               bar: 'bg-primary' },
  'Invoice':             { icon: Receipt,      bg: 'bg-surface-container',         text: 'text-on-surface-variant',       bar: 'bg-outline' },
  'Other':               { icon: File,         bg: 'bg-surface-container',         text: 'text-on-surface-variant',       bar: 'bg-outline' },
};

const DEFAULT_KPI_CATEGORIES = [
  { _id: 'Blood Test', label: 'Blood Tests', emptySub: 'Lab results' },
  { _id: 'Prescription', label: 'Prescriptions', emptySub: 'Active Rx' },
  { _id: 'X-Ray', label: 'Imaging & Scans', emptySub: 'X-Ray & MRI' },
];

const DEFAULT_BREAKDOWN_CATEGORIES = [
  { _id: 'Blood Test', count: 0 },
  { _id: 'Prescription', count: 0 },
  { _id: 'X-Ray', count: 0 },
  { _id: 'Vaccination', count: 0 },
  { _id: 'MRI/CT Scan', count: 0 },
];

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [insight, setInsight] = useState('');
  const [insightLoading, setInsightLoading] = useState(true);
  const [shareOpen, setShareOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    const loadDashboard = async () => {
      const statsPromise = api
        .get('/records/stats')
        .then(({ data }) => setStats(data))
        .catch(() => {});

      const insightPromise = api
        .get('/ai/insight')
        .then(({ data }) => setInsight(data.insight || ''))
        .catch(() => {})
        .finally(() => setInsightLoading(false));

      await Promise.all([statsPromise, insightPromise]);
    };
    loadDashboard();
  }, []);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const firstName = user?.name?.split(' ')[0] || 'there';
  const totalCount = stats?.total ?? 0;

  // Always build 4 balanced KPI cards for the 4-column desktop grid
  const actualCategories = stats?.byCategory || [];
  const categoryCardSlots = [];
  for (const cat of actualCategories) {
    if (categoryCardSlots.length >= 3) break;
    categoryCardSlots.push({
      key: cat._id || 'Other',
      label: cat._id || 'Other',
      count: cat.count,
      sub: totalCount ? `${Math.round((cat.count / totalCount) * 100)}% of vault` : 'Synced',
    });
  }
  for (const def of DEFAULT_KPI_CATEGORIES) {
    if (categoryCardSlots.length >= 3) break;
    if (!categoryCardSlots.some((c) => c.key === def._id)) {
      categoryCardSlots.push({
        key: def._id,
        label: def.label,
        count: 0,
        sub: def.emptySub,
      });
    }
  }

  const kpiCards = [
    {
      label: 'Total Records',
      value: stats ? stats.total : 0,
      sub: totalCount > 0 ? 'Synced & encrypted' : 'Vault ready',
      subClass: 'text-tertiary',
      icon: FolderHeart,
      iconBg: 'bg-primary-95 text-primary',
    },
    ...categoryCardSlots.map((slot) => {
      const meta = CATEGORY_META[slot.key] || CATEGORY_META['Other'];
      return {
        label: slot.label,
        value: slot.count,
        sub: slot.sub,
        subClass: 'text-on-surface-variant',
        icon: meta.icon,
        iconBg: `${meta.bg} ${meta.text}`,
      };
    }),
  ];

  // Always show 5 rows in Category Breakdown so the card stays balanced even with 0-1 active categories
  const breakdownRows = [...actualCategories.slice(0, 5)];
  for (const def of DEFAULT_BREAKDOWN_CATEGORIES) {
    if (breakdownRows.length >= 5) break;
    if (!breakdownRows.some((r) => (r._id || 'Other') === def._id)) {
      breakdownRows.push(def);
    }
  }

  const allergiesSummary = user?.allergies?.length
    ? user.allergies.slice(0, 2).join(', ')
    : 'No allergies listed';
  const contactsCount = user?.emergencyContacts?.length || 0;

  return (
    <main className="flex-1 min-w-0 px-gutter-md md:px-gutter-xl py-gutter-lg pb-24 lg:pb-gutter-xl max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
      {/* Page Header: Greeting + Quick Actions */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-on-surface">
            {greeting()}, {firstName}
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Your medical vault is encrypted and synced across{' '}
            <span className="tabular-nums font-medium text-on-surface">{totalCount}</span>{' '}
            record{totalCount === 1 ? '' : 's'}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => setShareOpen(true)}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
          >
            <QrCode size={17} aria-hidden="true" />
            <span className="font-label text-label-lg">Share Records</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/upload')}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-primary text-on-primary hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
          >
            <Plus size={17} aria-hidden="true" />
            <span className="font-label text-label-lg">Upload Record</span>
          </button>
        </div>
      </header>

      {/* KPI Stat Cards (Always 4 balanced columns on xl) */}
      <section
        aria-label="Record summary metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch"
      >
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <article
              key={card.label}
              className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-md flex flex-col justify-between gap-gutter-sm h-full"
            >
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-md text-on-surface-variant truncate">
                  {card.label}
                </span>
                <span
                  className={`w-9 h-9 rounded-md flex items-center justify-center shrink-0 ${card.iconBg}`}
                >
                  <Icon size={17} aria-hidden="true" />
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-gutter-sm">
                <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                  {card.value}
                </span>
                <span className={`font-body text-body-sm ${card.subClass} truncate`}>
                  {card.sub}
                </span>
              </div>
            </article>
          );
        })}
      </section>

      {/* Gemini AI Health Insight Banner */}
      <section aria-label="Gemini AI Health Insight">
        <article className="bg-ai-indigo-container border border-outline-variant rounded-lg p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="flex items-start gap-gutter-md flex-1">
            <span className="w-10 h-10 shrink-0 rounded-md bg-surface-container-lowest text-ai-indigo flex items-center justify-center">
              <Sparkles size={19} aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-gutter-xs flex-1">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <h2 className="font-headline text-title-lg text-on-ai-indigo-container">
                  Gemini AI Health Insight
                </h2>
                <Link
                  to="/timeline"
                  className="px-2.5 py-0.5 rounded-full bg-surface-container-lowest text-on-ai-indigo-container font-label text-label-sm hover:underline"
                >
                  View Timeline →
                </Link>
              </div>
              {insightLoading && totalCount > 0 ? (
                <div className="flex flex-col gap-2 mt-1 max-w-xl">
                  <div className="h-3.5 rounded bg-surface-container-lowest/70 w-5/6 animate-pulse" />
                  <div className="h-3.5 rounded bg-surface-container-lowest/70 w-2/3 animate-pulse" />
                </div>
              ) : insight && totalCount > 0 ? (
                <p className="font-body text-body-md text-on-ai-indigo-container max-w-prose text-pretty">
                  {insight}
                </p>
              ) : (
                <p className="font-body text-body-md text-on-ai-indigo-container/90 max-w-prose text-pretty">
                  Upload lab results, prescriptions, or scans to unlock personalized Gemini AI trend insights, automated tagging, and plain-language explanations.
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setChatOpen(true)}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2 rounded bg-ai-indigo text-on-ai-indigo hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ai-indigo transition-colors duration-state-change shrink-0"
          >
            <MessageSquare size={16} aria-hidden="true" />
            <span className="font-label text-label-md">Ask AI Assistant</span>
          </button>
        </article>
      </section>

      {/* 12-Column Lower Grid: Recent Records + Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Left 7 cols: Recent Records */}
        <section className="lg:col-span-7 flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-sm text-on-surface">Recent Records</h2>
            <Link
              to="/records"
              className="font-label text-label-lg text-primary hover:underline tabular-nums"
            >
              View All ({totalCount})
            </Link>
          </div>

          {stats?.recent?.length ? (
            <div className="flex flex-col gap-gutter-sm">
              {stats.recent.map((r) => (
                <RecordCard key={r._id} record={r} />
              ))}
            </div>
          ) : (
            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-lg">
              <div className="text-center flex flex-col items-center gap-gutter-sm pt-2">
                <span className="w-12 h-12 rounded-full bg-primary-95 text-primary flex items-center justify-center">
                  <FileUp size={22} aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-headline text-title-lg text-on-surface">
                    Your HealthVault is ready
                  </h3>
                  <p className="font-body text-body-md text-on-surface-variant max-w-md">
                    Upload your first prescription, blood test, or scan. Gemini AI will classify and summarize it in seconds.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/upload')}
                  className="mt-1 inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-2.5 rounded bg-primary text-on-primary hover:bg-primary-container font-label text-label-lg transition-colors duration-state-change"
                >
                  <Plus size={16} aria-hidden="true" />
                  <span>Upload First Record</span>
                </button>
              </div>

              {/* 3-step quick workflow preview */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm pt-gutter-md border-t border-outline-variant">
                <div className="bg-surface-container-low rounded-lg p-3 flex flex-col gap-1">
                  <span className="font-label text-label-sm text-primary">1. Smart Upload</span>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    PDF, JPG, PNG, or WEBP up to 20MB stored securely.
                  </p>
                </div>
                <div className="bg-surface-container-low rounded-lg p-3 flex flex-col gap-1">
                  <span className="font-label text-label-sm text-ai-indigo">2. Gemini AI</span>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Auto-categorizes, summarizes, and extracts tags.
                  </p>
                </div>
                <div className="bg-surface-container-low rounded-lg p-3 flex flex-col gap-1">
                  <span className="font-label text-label-sm text-tertiary">3. QR Share</span>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Instant zero-login clinical access for doctors.
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Right 5 cols: Category Breakdown + Emergency Quick Status */}
        <aside className="lg:col-span-5 flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-sm text-on-surface">Vault Overview</h2>
            <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">
              {totalCount} total
            </span>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between pb-3 border-b border-outline-variant">
              <h3 className="font-headline text-title-md text-on-surface">Category Breakdown</h3>
              <Link
                to="/records"
                className="font-label text-label-md text-primary hover:underline"
              >
                Filter
              </Link>
            </div>

            <div className="flex flex-col gap-3.5">
              {breakdownRows.map(({ _id: cat, count }) => {
                const label = cat || 'Other';
                const meta = CATEGORY_META[label] || CATEGORY_META['Other'];
                const pct = totalCount ? Math.round((count / totalCount) * 100) : 0;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => navigate(`/records?category=${encodeURIComponent(label)}`)}
                    className="flex flex-col gap-1.5 text-left group rounded-md p-1 -m-1 hover:bg-surface-container-low transition-colors duration-state-change"
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <span className="inline-flex items-center gap-2 font-label text-label-md text-on-surface group-hover:text-primary transition-colors">
                        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${meta.bar}`} />
                        <span>{label}</span>
                      </span>
                      <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
                      <div
                        className={`h-2 rounded-full ${meta.bar} transition-all duration-500`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Emergency Quick Status Card */}
          <div className="bg-error-container border border-outline-variant rounded-lg p-gutter-md flex items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-sm min-w-0">
              <span className="w-10 h-10 rounded-md bg-error text-on-error flex items-center justify-center shrink-0">
                <AlertTriangle size={19} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-label text-label-lg text-on-error-container">
                  {user?.bloodGroup ? 'Emergency Profile Ready' : 'Complete Emergency Profile'}
                </p>
                <p className="font-body text-body-sm text-on-error-container truncate">
                  {user?.bloodGroup || 'No Blood Group'} · {allergiesSummary} · {contactsCount}{' '}
                  Contact{contactsCount === 1 ? '' : 's'}
                </p>
              </div>
            </div>
            <Link
              to="/emergency"
              className="font-label text-label-md text-on-error-container hover:underline shrink-0"
            >
              Edit
            </Link>
          </div>

          {/* Vault Security Status Card */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-md flex items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-sm min-w-0">
              <span className="w-10 h-10 rounded-md bg-tertiary-95 text-tertiary-20 flex items-center justify-center shrink-0">
                <ShieldCheck size={19} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-label text-label-md text-on-surface">
                  Encrypted Doctor Sharing
                </p>
                <p className="font-body text-body-sm text-on-surface-variant truncate">
                  Create time-limited QR links anytime
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="font-label text-label-md text-primary hover:underline shrink-0"
            >
              Share
            </button>
          </div>
        </aside>
      </div>

      {shareOpen && <ShareModal onClose={() => setShareOpen(false)} />}
      <ChatBot
        open={chatOpen}
        onOpenChange={setChatOpen}
        recordCount={stats?.total}
      />
    </main>
  );
}
