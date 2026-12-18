import { useNavigate } from 'react-router-dom';
import {
  Sparkles, ArrowRight, QrCode, FileUp,
  AlertTriangle, Search, Lock
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import heroImage from '../assets/hero-telehealth.jpg';

const TRUST_STATS = [
  { value: '100%', label: 'Patient Controlled', colorClass: 'text-primary tabular-nums' },
  { value: 'AI Powered', label: 'Gemini Analysis', colorClass: 'text-ai-indigo' },
  { value: '∞', label: 'Record Storage', colorClass: 'text-primary' },
  { value: '24/7', label: 'Access Anywhere', colorClass: 'text-tertiary tabular-nums' },
];

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* Clean Sticky Top Navbar */}
      <header className="sticky top-0 z-30 bg-surface-container-lowest border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
          <a
            href="#top"
            className="flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          >
            <BrandLogo />
          </a>

          <div className="flex items-center gap-gutter-lg">
            <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-gutter-lg">
              <a
                href="#features"
                className="font-label text-label-lg text-on-surface-variant hover:text-primary transition-colors duration-state-change"
              >
                Features
              </a>
              <a
                href="#security"
                className="font-label text-label-lg text-on-surface-variant hover:text-primary transition-colors duration-state-change"
              >
                Security
              </a>
              <a
                href="#sharing"
                className="font-label text-label-lg text-on-surface-variant hover:text-primary transition-colors duration-state-change"
              >
                Doctor Sharing
              </a>
            </nav>

            <div className="flex items-center gap-gutter-sm shrink-0">
              <button
                type="button"
                onClick={() => navigate('/auth')}
                className="font-label text-label-md text-on-surface hover:text-primary px-gutter-sm py-1.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary shrink-0 transition-colors duration-state-change"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => navigate('/auth?mode=register')}
                className="inline-flex items-center justify-center px-gutter-md py-2 rounded-full bg-primary text-on-primary hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change shrink-0"
              >
                <span className="font-label text-label-md">Get Started</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Framed Split Hero */}
        <section className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg pt-gutter-lg pb-section">
          <div className="grid grid-cols-1 lg:grid-cols-12 rounded-xl overflow-hidden border border-outline-variant bg-primary">
            {/* Left Clinical Teal Panel */}
            <div className="lg:col-span-7 px-gutter-lg md:px-section py-section flex flex-col justify-center items-start gap-gutter-lg">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-20 text-cyan-accent-container">
                <Sparkles size={14} aria-hidden="true" />
                <span className="font-label text-label-md">Powered by Google Gemini AI</span>
              </span>

              <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-on-primary text-balance max-w-xl">
                Your Medical History, Always Accessible
              </h1>

              <p className="font-body text-body-lg text-primary-95 max-w-lg text-pretty">
                Store lab results, prescriptions, and imaging in one patient-controlled vault. Understand every report with Gemini AI and share securely with any doctor via QR code.
              </p>

              <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => navigate('/auth?mode=register')}
                  className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-3 rounded-full bg-cyan-accent-container text-on-cyan-accent-container hover:bg-surface-container-lowest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-primary transition-colors duration-state-change"
                >
                  <span className="font-label text-label-lg">Create Free Vault</span>
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/auth')}
                  className="inline-flex items-center justify-center px-gutter-lg py-3 rounded-full bg-primary-20 text-on-primary hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-primary transition-colors duration-state-change"
                >
                  <span className="font-label text-label-lg">Sign In</span>
                </button>
              </div>
            </div>

            {/* Right Lifestyle Photo + Floating Verified Card */}
            <div className="lg:col-span-5 min-h-[320px] lg:min-h-[480px] relative bg-primary-20">
              <img
                src={heroImage}
                alt="Hand holding a smartphone displaying a doctor consultation"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-4 left-4 right-4 bg-surface-container-lowest/95 border border-outline-variant rounded-lg p-gutter-md flex items-center justify-between gap-gutter-sm shadow-lg">
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <span className="w-9 h-9 rounded-full bg-tertiary-95 text-tertiary-20 flex items-center justify-center shrink-0">
                    <QrCode size={18} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-label text-label-md text-on-surface truncate">
                      Instant Doctor Share
                    </p>
                    <p className="font-body text-body-sm text-on-surface-variant truncate">
                      Read-only · Auto-expires in 24h
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-tertiary-95 text-tertiary-20 font-label text-label-sm shrink-0">
                  Active
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Centered Statement & Trust Stats */}
        <section className="bg-surface-container-lowest border-y border-outline-variant py-section">
          <div className="max-w-5xl mx-auto px-gutter-md md:px-gutter-lg flex flex-col items-center text-center gap-gutter-xl">
            <h2 className="font-headline text-headline-lg text-on-surface text-balance max-w-2xl">
              Taking control of your health records, simplified for every visit
            </h2>

            <div className="w-full grid grid-cols-2 md:grid-cols-4 gap-gutter-lg pt-gutter-lg border-t border-outline-variant">
              {TRUST_STATS.map((stat) => (
                <div key={stat.label} className="flex flex-col items-center gap-gutter-xs">
                  <span className={`font-headline text-headline-lg ${stat.colorClass}`}>
                    {stat.value}
                  </span>
                  <span className="font-body text-body-md text-on-surface-variant">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6-Card Feature Bento Grid */}
        <section id="features" className="bg-surface-container-low py-section">
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-gutter-xl">
            <div className="max-w-2xl flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-headline-lg text-on-surface text-balance">
                Built for patients, trusted in the clinic
              </h2>
              <p className="font-body text-body-lg text-on-surface-variant text-pretty">
                Organize decades of medical history, translate complex labs into plain English, and share safely with clinicians.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-gutter-lg items-stretch">
              {/* 1. Smart Upload */}
              <article className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-md h-full">
                <div className="flex flex-col gap-gutter-sm">
                  <span className="w-11 h-11 rounded-full bg-primary-95 text-primary flex items-center justify-center">
                    <FileUp size={20} aria-hidden="true" />
                  </span>
                  <h3 className="font-headline text-headline-sm text-on-surface">Smart Upload</h3>
                  <p className="font-body text-body-md text-on-surface-variant text-pretty">
                    Drag and drop PDFs, lab reports, or high-res imaging up to 20MB. HealthVault automatically detects categories and extracts visit dates.
                  </p>
                </div>
                <div className="flex flex-wrap gap-gutter-xs pt-gutter-sm border-t border-outline-variant">
                  {['PDF', 'JPG / PNG', 'WEBP'].map((fmt) => (
                    <span
                      key={fmt}
                      className="px-3 py-1 rounded-full bg-surface-container text-on-surface-variant font-label text-label-sm"
                    >
                      {fmt}
                    </span>
                  ))}
                </div>
              </article>

              {/* 2. AI Summarization (Google Gemini) */}
              <article className="lg:col-span-7 bg-ai-indigo-container border border-outline-variant rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-md h-full">
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="w-11 h-11 rounded-full bg-surface-container-lowest text-ai-indigo flex items-center justify-center">
                      <Sparkles size={20} aria-hidden="true" />
                    </span>
                    <span className="px-3 py-1 rounded-full bg-ai-indigo text-on-ai-indigo font-label text-label-sm">
                      Google Gemini
                    </span>
                  </div>
                  <h3 className="font-headline text-headline-sm text-on-ai-indigo-container">
                    AI Summarization
                  </h3>
                  <p className="font-body text-body-md text-on-ai-indigo-container text-pretty max-w-prose">
                    Turn dense pathology reports and discharge summaries into clear, plain-language takeaways with automatic medical #tags and trend insights.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-gutter-xs">
                  {['#lipid-panel', '#vitamin-d', '#cardiology'].map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-full bg-surface-container-lowest text-on-ai-indigo-container font-label text-label-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </article>

              {/* 3. Secure QR Sharing */}
              <article
                id="sharing"
                className="lg:col-span-4 bg-surface-container-lowest border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-sm h-full"
              >
                <span className="w-11 h-11 rounded-full bg-primary-95 text-primary flex items-center justify-center">
                  <QrCode size={20} aria-hidden="true" />
                </span>
                <h3 className="font-headline text-headline-sm text-on-surface">Secure QR Sharing</h3>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  Generate a zero-login, read-only doctor view with a scannable QR code and selectable 1h to 72h expiry windows.
                </p>
              </article>

              {/* 4. Emergency Access */}
              <article className="lg:col-span-4 bg-surface-container-lowest border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-sm h-full">
                <span className="w-11 h-11 rounded-full bg-error-container text-on-error-container flex items-center justify-center">
                  <AlertTriangle size={20} aria-hidden="true" />
                </span>
                <h3 className="font-headline text-headline-sm text-on-surface">Emergency Access</h3>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  Surface blood group, severe allergies, active medications, and emergency contacts first when every second counts.
                </p>
              </article>

              {/* 5. Instant Search */}
              <article className="lg:col-span-4 bg-surface-container-lowest border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-sm h-full">
                <span className="w-11 h-11 rounded-full bg-cyan-accent-container text-on-cyan-accent-container flex items-center justify-center">
                  <Search size={20} aria-hidden="true" />
                </span>
                <h3 className="font-headline text-headline-sm text-on-surface">Instant Search</h3>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  Filter across 10 clinical categories or search instantly by record title, doctor, hospital, diagnosis, or AI tag.
                </p>
              </article>

              {/* 6. Privacy First */}
              <article
                id="security"
                className="lg:col-span-12 bg-primary text-on-primary rounded-xl p-gutter-lg md:p-gutter-xl flex flex-col md:flex-row md:items-center justify-between gap-gutter-lg"
              >
                <div className="flex items-start gap-gutter-md">
                  <span className="w-11 h-11 shrink-0 rounded-full bg-primary-20 text-cyan-accent-container flex items-center justify-center">
                    <Lock size={20} aria-hidden="true" />
                  </span>
                  <div className="flex flex-col gap-gutter-xs">
                    <h3 className="font-headline text-headline-sm text-on-primary">Privacy First</h3>
                    <p className="font-body text-body-md text-primary-95 max-w-prose text-pretty">
                      Your health records belong strictly to you. Encrypted at rest, never sold, and shared only when you explicitly issue a revocable token.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/auth?mode=register')}
                  className="inline-flex items-center justify-center px-gutter-lg py-3 rounded-full bg-cyan-accent-container text-on-cyan-accent-container hover:bg-surface-container-lowest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-primary transition-colors duration-state-change shrink-0"
                >
                  <span className="font-label text-label-lg">Start Your Vault</span>
                </button>
              </article>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-surface-container-lowest border-t border-outline-variant py-gutter-lg">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <BrandLogo size="sm" />
            <span className="font-body text-body-sm text-on-surface-variant">
              · Patient-Controlled Medical Records
            </span>
          </div>
          <div className="flex items-center gap-gutter-lg">
            <a
              href="#security"
              className="font-body text-body-sm text-on-surface-variant hover:text-on-surface"
            >
              Encryption
            </a>
            <a
              href="#features"
              className="font-body text-body-sm text-on-surface-variant hover:text-on-surface"
            >
              Privacy Policy
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
