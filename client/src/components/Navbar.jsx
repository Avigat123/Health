import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, FolderHeart, FileUp, GitBranch,
  AlertTriangle, LogOut, Menu, X, ArrowLeft
} from 'lucide-react';
import BrandLogo from './BrandLogo';

const NAV_LINKS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/records', label: 'Records', icon: FolderHeart },
  { to: '/upload', label: 'Upload Record', icon: FileUp },
  { to: '/timeline', label: 'Timeline', icon: GitBranch },
  { to: '/emergency', label: 'Emergency Profile', icon: AlertTriangle, isEmergency: true },
];

const MOBILE_NAV = [
  { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { to: '/records', label: 'Records', icon: FolderHeart },
  { to: '/upload', label: 'Upload', icon: FileUp },
  { to: '/emergency', label: 'Emergency', icon: AlertTriangle, isEmergency: true },
];

function getInitials(name) {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  return parts.length >= 2
    ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    : parts[0].slice(0, 2).toUpperCase();
}

function getMobilePageLabel(pathname) {
  if (pathname.startsWith('/records/')) return 'Detail';
  if (pathname === '/records') return 'Records';
  if (pathname === '/upload') return 'Upload';
  if (pathname === '/timeline') return 'Timeline';
  if (pathname === '/emergency') return 'Emergency';
  return 'Dashboard';
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleLogout = () => {
    setDrawerOpen(false);
    logout();
    navigate('/');
  };

  const isActiveRoute = (to) => {
    if (to === '/records' && location.pathname.startsWith('/records')) return true;
    return location.pathname === to;
  };

  const isRecordDetail = location.pathname.startsWith('/records/');
  const initials = getInitials(user?.name);
  const mobileLabel = getMobilePageLabel(location.pathname);

  return (
    <>
      {/* Desktop Left Sidebar (256px) */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:shrink-0 sticky top-0 h-screen bg-surface-container-lowest border-r border-outline-variant justify-between p-gutter-md z-30">
        <div className="flex flex-col gap-gutter-lg">
          {/* Brand */}
          <Link
            to="/dashboard"
            className="flex items-center px-2 py-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <BrandLogo />
          </Link>

          {/* Primary Navigation */}
          <nav aria-label="Main navigation" className="flex flex-col gap-gutter-xs">
            {NAV_LINKS.map((item) => {
              const { to, label, isEmergency } = item;
              const Icon = item.icon;
              const active = isActiveRoute(to);
              let linkClasses =
                'flex items-center gap-gutter-sm px-3 py-2.5 rounded font-label text-label-lg transition-colors duration-state-change ';
              if (active && isEmergency) {
                linkClasses += 'bg-error-container text-on-error-container';
              } else if (active) {
                linkClasses += 'bg-primary-95 text-primary-20';
              } else if (isEmergency) {
                linkClasses +=
                  'text-on-surface-variant hover:bg-error-container hover:text-on-error-container';
              } else {
                linkClasses +=
                  'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface';
              }

              return (
                <Link
                  key={to}
                  to={to}
                  aria-current={active ? 'page' : undefined}
                  className={linkClasses}
                >
                  <Icon size={18} aria-hidden="true" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Patient Profile Footer + Sign Out */}
        <div className="pt-gutter-md border-t border-outline-variant flex flex-col gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm px-2">
            <div className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center font-label text-label-md shrink-0">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-label text-label-md text-on-surface truncate">{user?.name}</p>
              <p className="font-body text-body-sm text-on-surface-variant truncate">
                {user?.bloodGroup ? `Blood Group ${user.bloodGroup}` : user?.email}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-gutter-sm px-3 py-2 rounded text-on-surface-variant hover:bg-error-container hover:text-on-error-container font-label text-label-md transition-colors duration-state-change w-full text-left"
          >
            <LogOut size={16} aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 bg-surface-container-lowest border-b border-outline-variant px-gutter-md h-14 flex items-center justify-between">
        {isRecordDetail ? (
          <Link
            to="/records"
            className="inline-flex items-center gap-1 font-label text-label-md text-primary"
          >
            <ArrowLeft size={18} aria-hidden="true" />
            <span>Records</span>
          </Link>
        ) : (
          <Link to="/dashboard" className="flex items-center">
            <BrandLogo size="sm" />
          </Link>
        )}

        <div className="flex items-center gap-gutter-sm">
          <span
            className={`font-label text-label-md ${
              location.pathname === '/emergency' ? 'text-error' : 'text-on-surface-variant'
            }`}
          >
            {mobileLabel}
          </span>
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setDrawerOpen(true)}
            className="w-9 h-9 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low"
          >
            <Menu size={20} aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Mobile Slide-Out Drawer */}
      {drawerOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-on-surface/40 flex"
          onClick={(e) => e.target === e.currentTarget && setDrawerOpen(false)}
        >
          <div className="w-72 min-h-screen bg-surface-container-lowest p-gutter-md flex flex-col justify-between shadow-xl">
            <div className="flex flex-col gap-gutter-lg">
              <div className="flex items-center justify-between">
                <BrandLogo size="sm" />
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setDrawerOpen(false)}
                  className="w-9 h-9 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low"
                >
                  <X size={20} aria-hidden="true" />
                </button>
              </div>

              <nav aria-label="Mobile drawer navigation" className="flex flex-col gap-gutter-xs">
                {NAV_LINKS.map((item) => {
                  const { to, label, isEmergency } = item;
                  const Icon = item.icon;
                  const active = isActiveRoute(to);
                  let cls =
                    'flex items-center gap-gutter-sm px-3 py-2.5 rounded font-label text-label-lg transition-colors duration-state-change ';
                  if (active && isEmergency) {
                    cls += 'bg-error-container text-on-error-container';
                  } else if (active) {
                    cls += 'bg-primary-95 text-primary-20';
                  } else {
                    cls += 'text-on-surface-variant hover:bg-surface-container-low';
                  }
                  return (
                    <Link
                      key={to}
                      to={to}
                      onClick={() => setDrawerOpen(false)}
                      className={cls}
                    >
                      <Icon size={18} aria-hidden="true" />
                      <span>{label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="pt-gutter-md border-t border-outline-variant flex flex-col gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm px-2">
                <div className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center font-label text-label-md shrink-0">
                  {initials}
                </div>
                <div className="min-w-0">
                  <p className="font-label text-label-md text-on-surface truncate">{user?.name}</p>
                  <p className="font-body text-body-sm text-on-surface-variant truncate">
                    {user?.bloodGroup ? `Blood Group ${user.bloodGroup}` : user?.email}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-gutter-sm px-3 py-2.5 rounded text-error hover:bg-error-container font-label text-label-md w-full text-left"
              >
                <LogOut size={16} aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface-container-lowest border-t border-outline-variant h-16 px-gutter-sm grid grid-cols-4 items-center"
      >
        {MOBILE_NAV.map((item) => {
          const { to, label, isEmergency } = item;
          const Icon = item.icon;
          const active = isActiveRoute(to);
          const colorCls = active
            ? isEmergency
              ? 'text-error'
              : 'text-primary'
            : 'text-on-surface-variant';
          return (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center justify-center gap-0.5 ${colorCls}`}
            >
              <Icon size={20} aria-hidden="true" />
              <span className="font-label text-label-sm">{label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
