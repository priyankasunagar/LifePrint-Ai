import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, ArrowRight, Eye, EyeOff, Lock, Mail, Shield, Stethoscope } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import type { Role } from '@/types';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>('admin');
  const [email, setEmail] = useState(role === 'admin' ? 'admin@lifeprint.ai' : 'priya.nair@lifeprint.ai');
  const [password, setPassword] = useState('lifeprint');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');

  function switchRole(r: Role) {
    setRole(r);
    setEmail(r === 'admin' ? 'admin@lifeprint.ai' : 'priya.nair@lifeprint.ai');
    setError('');
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }
    login(role, email);
    navigate('/dashboard');
  }

  return (
    <div className="min-h-screen lp-grad-mesh flex items-center justify-center p-5 relative overflow-hidden">
      <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[var(--lp-blue-500)]/30 blur-3xl" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-[var(--lp-blue-400)]/25 blur-3xl" />

      <div className="relative w-full max-w-md animate-scale-in">
        <div className="text-center mb-6">
          <span className="inline-grid place-items-center w-14 h-14 rounded-2xl lp-grad-blue shadow-xl shadow-blue-900/40 mb-4">
            <Activity className="w-7 h-7 text-white" strokeWidth={2.5} />
          </span>
          <h1 className="font-display text-2xl font-bold text-white">Welcome to LifePrint AI</h1>
          <p className="text-sm text-white/60 mt-1">Sign in to access the emergency identification platform</p>
        </div>

        <div className="glass-dark rounded-2xl p-6 shadow-2xl">
          {/* role tabs */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-white/5 mb-5">
            {(['admin', 'doctor'] as Role[]).map((r) => {
              const Icon = r === 'admin' ? Shield : Stethoscope;
              return (
                <button
                  key={r}
                  onClick={() => switchRole(r)}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition ${
                    role === r ? 'lp-grad-blue text-white shadow-lg' : 'text-white/60 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" /> {r === 'admin' ? 'Admin' : 'Doctor'}
                </button>
              );
            })}
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1.5">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg bg-white/10 border border-white/15 pl-10 pr-3 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-[var(--lp-blue-400)] focus:ring-2 focus:ring-[var(--lp-blue-500)]/30"
                  placeholder="you@hospital.org"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                <input
                  type={show ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg bg-white/10 border border-white/15 pl-10 pr-10 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-[var(--lp-blue-400)] focus:ring-2 focus:ring-[var(--lp-blue-500)]/30"
                  placeholder="••••••••"
                />
                <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white">
                  {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && <p className="text-xs text-red-300 bg-red-500/10 rounded-lg px-3 py-2">{error}</p>}

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 py-3 rounded-lg lp-grad-blue text-white font-semibold shadow-lg shadow-blue-900/40 hover:-translate-y-0.5 transition"
            >
              Sign in as {role === 'admin' ? 'Admin' : 'Doctor'} <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-5 pt-5 border-t border-white/10">
            <p className="text-[11px] text-white/50 text-center">Demo credentials — pre-filled. Just click sign in.</p>
            <div className="mt-2 grid grid-cols-2 gap-2 text-[11px]">
              <div className="glass-dark rounded-lg px-3 py-2 text-white/70">
                <p className="font-semibold text-white/90">Admin</p>
                <p>admin@lifeprint.ai</p>
                <p>lifeprint</p>
              </div>
              <div className="glass-dark rounded-lg px-3 py-2 text-white/70">
                <p className="font-semibold text-white/90">Doctor</p>
                <p>priya.nair@lifeprint.ai</p>
                <p>lifeprint</p>
              </div>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-white/50 mt-5">
          <a href="/" className="hover:text-white">← Back to home</a>
        </p>
      </div>
    </div>
  );
}
