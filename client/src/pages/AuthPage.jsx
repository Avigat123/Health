import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ShieldCheck, Lock, Mail, Eye, EyeOff,
  ArrowRight, Loader2, User
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/BrandLogo';
import toast from 'react-hot-toast';

export default function AuthPage() {
  const [params] = useSearchParams();
  const [mode, setMode] = useState(params.get('mode') === 'register' ? 'register' : 'login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const { login, register, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (mode === 'login') {
      const res = await login(form.email, form.password);
      if (res.success) {
        toast.success('Welcome back!');
        navigate('/dashboard');
      } else {
        toast.error(res.message);
      }
    } else {
      if (!form.name.trim()) return toast.error('Name is required');
      const res = await register(form.name, form.email, form.password);
      if (res.success) {
        toast.success('Account created!');
        navigate('/dashboard');
      } else {
        toast.error(res.message);
      }
    }
  };

  const isSignup = mode === 'register';

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-surface text-on-surface">
      {/* Left Brand & Trust Panel */}
      <aside className="lg:col-span-5 bg-primary text-on-primary p-gutter-lg md:p-section flex flex-col justify-between gap-gutter-xl">
        <Link to="/" className="flex items-center w-fit rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-primary">
          <BrandLogo variant="inverse" />
        </Link>

        <div className="flex flex-col gap-gutter-md max-w-md">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-20 text-cyan-accent-container w-fit">
            <ShieldCheck size={15} aria-hidden="true" />
            <span className="font-label text-label-md">Patient-Controlled Vault</span>
          </span>
          <h1 className="font-headline text-headline-lg text-on-primary text-balance">
            Your medical history, encrypted and ready for every visit
          </h1>
          <p className="font-body text-body-lg text-primary-95 text-pretty">
            Upload lab reports, get instant Gemini AI summaries, and share time-limited read-only views with your care team.
          </p>
        </div>

        <div className="flex flex-col gap-gutter-sm pt-gutter-md border-t border-primary-container">
          <div className="flex items-center gap-gutter-sm">
            <Lock size={16} className="text-cyan-accent-container shrink-0" aria-hidden="true" />
            <span className="font-body text-body-sm text-primary-95">
              AES-256 encrypted storage · Zero third-party data sharing
            </span>
          </div>
        </div>
      </aside>

      {/* Right Auth Card */}
      <main className="lg:col-span-7 flex items-center justify-center p-gutter-md md:p-section bg-surface">
        <div className="w-full max-w-md bg-surface-container-lowest border border-outline-variant rounded-xl p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg">
          {/* Sign In / Create Account Toggle */}
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="grid grid-cols-2 p-1 rounded-lg bg-surface-container-low border border-outline-variant"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isSignup}
              onClick={() => setMode('login')}
              className={`py-2 rounded-md font-label text-label-lg transition-colors duration-state-change ${
                !isSignup
                  ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isSignup}
              onClick={() => setMode('register')}
              className={`py-2 rounded-md font-label text-label-lg transition-colors duration-state-change ${
                isSignup
                  ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Create Account
            </button>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md text-on-surface">
              {isSignup ? 'Create your HealthVault' : 'Welcome back'}
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              {isSignup
                ? 'Start organizing your medical records with Gemini AI.'
                : 'Sign in to access your encrypted medical records.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            {isSignup && (
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Full Name</span>
                <div className="relative flex items-center">
                  <User
                    size={17}
                    className="text-on-surface-variant absolute left-3 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="reg-name"
                    type="text"
                    placeholder="Maya Lin"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                    className="w-full pl-10 pr-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-on-surface-variant font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                  />
                </div>
              </label>
            )}

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Email Address</span>
              <div className="relative flex items-center">
                <Mail
                  size={17}
                  className="text-on-surface-variant absolute left-3 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="auth-email"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                  className="w-full pl-10 pr-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-on-surface-variant font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Password</span>
              <div className="relative flex items-center">
                <Lock
                  size={17}
                  className="text-on-surface-variant absolute left-3 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="auth-password"
                  type={showPw ? 'text' : 'password'}
                  placeholder={isSignup ? 'At least 6 characters' : 'Your password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  minLength={isSignup ? 6 : undefined}
                  required
                  className="w-full pl-10 pr-10 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-on-surface-variant font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                />
                <button
                  type="button"
                  aria-label="Toggle password visibility"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 text-on-surface-variant hover:text-on-surface"
                >
                  {showPw ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
                </button>
              </div>
            </label>

            <button
              id="auth-submit"
              type="submit"
              disabled={loading}
              className="w-full mt-gutter-xs inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-primary text-on-primary hover:bg-primary-container disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
            >
              {loading ? (
                <>
                  <Loader2 size={17} className="animate-spin" aria-hidden="true" />
                  <span className="font-label text-label-lg">Processing...</span>
                </>
              ) : (
                <>
                  <span className="font-label text-label-lg">
                    {isSignup ? 'Create Free Vault' : 'Sign In to Vault'}
                  </span>
                  <ArrowRight size={17} aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          {/* Security Trust Indicator */}
          <div className="pt-gutter-md border-t border-outline-variant flex items-center justify-center gap-gutter-xs text-on-surface-variant">
            <ShieldCheck size={16} className="text-tertiary shrink-0" aria-hidden="true" />
            <span className="font-body text-body-sm">
              HIPAA-aligned encryption · Protected session
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}
