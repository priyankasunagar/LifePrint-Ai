import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Activity, LogIn, LogOut, Menu, Shield, Stethoscope, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';

const navLinks = [
  { label: 'About', href: '/#about' },
  { label: 'Features', href: '/#features' },
  { label: 'How it works', href: '/#how' },
  { label: 'Contact', href: '/#contact' },
];

export function PublicNavbar() {
  const [open, setOpen] = useState(false);
  const { isAuthed, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="fixed top-0 inset-x-0 z-50">
      <div className="glass border-b border-white/40">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="h-16 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2.5 group">
              <span className="relative grid place-items-center w-9 h-9 rounded-xl lp-grad-blue shadow-lg shadow-blue-500/30">
                <Activity className="w-5 h-5 text-white" strokeWidth={2.5} />
                <span className="absolute inset-0 rounded-xl ring-1 ring-white/40" />
              </span>
              <span className="font-display text-lg font-bold tracking-tight text-[var(--lp-ink-900)]">
                LifePrint<span className="lp-text-grad"> AI</span>
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-7">
              {navLinks.map((l) => (
                <a key={l.href} href={l.href} className="text-sm font-medium text-[var(--lp-ink-700)] hover:text-[var(--lp-blue-700)] transition-colors">
                  {l.label}
                </a>
              ))}
            </nav>

            <div className="hidden md:flex items-center gap-3">
              {isAuthed ? (
                <>
                  <button onClick={() => navigate('/dashboard')} className="px-4 py-2 text-sm font-semibold rounded-lg bg-white/70 hover:bg-white text-[var(--lp-blue-700)] border border-blue-200 transition">
                    Dashboard
                  </button>
                  <button onClick={() => { logout(); navigate('/'); }} className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg lp-grad-blue text-white shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 transition">
                    <LogOut className="w-4 h-4" /> Sign out
                  </button>
                </>
              ) : (
                <button onClick={() => navigate('/login')} className="flex items-center gap-1.5 px-5 py-2 text-sm font-semibold rounded-lg lp-grad-blue text-white shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 hover:-translate-y-0.5 transition">
                  <LogIn className="w-4 h-4" /> Login
                </button>
              )}
            </div>

            <button className="md:hidden p-2 rounded-lg hover:bg-white/60" onClick={() => setOpen((v) => !v)} aria-label="Menu">
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="md:hidden glass border-t border-white/40 animate-slide-down">
            <div className="px-5 py-4 flex flex-col gap-3">
              {navLinks.map((l) => (
                <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="text-sm font-medium text-[var(--lp-ink-700)] py-1">
                  {l.label}
                </a>
              ))}
              <div className="h-px bg-blue-100 my-1" />
              {isAuthed ? (
                <>
                  <button onClick={() => { setOpen(false); navigate('/dashboard'); }} className="text-left text-sm font-semibold text-[var(--lp-blue-700)]">Dashboard</button>
                  <button onClick={() => { setOpen(false); logout(); navigate('/'); }} className="text-left text-sm font-semibold text-red-600">Sign out</button>
                </>
              ) : (
                <button onClick={() => { setOpen(false); navigate('/login'); }} className="text-left text-sm font-semibold text-[var(--lp-blue-700)]">Login</button>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

const dashboardLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: Activity },
  { to: '/register', label: 'Register Patient', icon: Shield },
  { to: '/emergency', label: 'Emergency Search', icon: Stethoscope },
  { to: '/admin', label: 'Admin Panel', icon: Shield },
];

export function DashboardSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <aside className="flex flex-col h-full w-64 lp-grad-ink text-white">
      <div className="p-5 border-b border-white/10">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="grid place-items-center w-9 h-9 rounded-xl lp-grad-blue shadow-lg shadow-blue-500/40">
            <Activity className="w-5 h-5 text-white" strokeWidth={2.5} />
          </span>
          <span className="font-display text-lg font-bold">LifePrint<span className="text-[var(--lp-blue-300)]"> AI</span></span>
        </Link>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {dashboardLinks.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                isActive ? 'bg-white/15 text-white shadow-inner' : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <l.icon className="w-4.5 h-4.5" />
            {l.label}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-white/10">
        <div className="px-3 py-2 mb-2">
          <p className="text-xs text-white/50 uppercase tracking-wider">{user?.role}</p>
          <p className="text-sm font-semibold truncate">{user?.name}</p>
          <p className="text-xs text-white/50 truncate">{user?.email}</p>
        </div>
        <button
          onClick={() => { logout(); navigate('/'); }}
          className="flex items-center gap-2 w-full px-3.5 py-2.5 rounded-xl text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white transition"
        >
          <LogOut className="w-4 h-4" /> Sign out
        </button>
      </div>
    </aside>
  );
}
