import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity, ArrowRight, CalendarClock, Fingerprint, HeartPulse, Plus, Siren, Stethoscope, Users,
} from 'lucide-react';
import { StatCard } from '@/components/StatCard';
import { GlassCard } from '@/components/GlassCard';
import { getActivity, getDoctors, getPatients, getSearchCount } from '@/lib/store';
import type { ActivityLog, Doctor, Patient } from '@/types';

const TYPE_META: Record<ActivityLog['type'], { icon: React.ElementType; color: string; label: string }> = {
  registration: { icon: Plus, color: 'text-emerald-600 bg-emerald-50', label: 'Registration' },
  emergency_search: { icon: Siren, color: 'text-red-600 bg-red-50', label: 'Emergency' },
  doctor_added: { icon: Stethoscope, color: 'text-[var(--lp-blue-600)] bg-blue-50', label: 'Doctor' },
  login: { icon: ArrowRight, color: 'text-amber-600 bg-amber-50', label: 'Login' },
  patient_update: { icon: Activity, color: 'text-indigo-600 bg-indigo-50', label: 'Update' },
  patient_delete: { icon: ArrowRight, color: 'text-rose-600 bg-rose-50', label: 'Delete' },
};

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

export function DashboardPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [activity, setActivity] = useState<ActivityLog[]>([]);
  const [searches, setSearches] = useState(0);

  useEffect(() => {
    setPatients(getPatients());
    setDoctors(getDoctors());
    setActivity(getActivity());
    setSearches(getSearchCount());
  }, []);

  const recentPatients = patients.slice(0, 4);

  return (
    <div className="space-y-6">
      <div className="animate-fade-up">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--lp-ink-900)]">Dashboard</h1>
        <p className="text-sm text-[var(--lp-ink-700)]/70 mt-1">Overview of your emergency identification platform</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Patients" value={patients.length} icon={Users} accent="lp-grad-blue" trend="+1 this week" delay={0} />
        <StatCard label="Emergency Searches" value={searches} icon={Siren} accent="bg-gradient-to-br from-red-500 to-rose-600" delay={80} />
        <StatCard label="Registered Doctors" value={doctors.length} icon={Stethoscope} accent="bg-gradient-to-br from-emerald-500 to-teal-600" delay={160} />
        <StatCard label="Biometric Records" value={patients.length * 2} icon={Fingerprint} accent="bg-gradient-to-br from-indigo-500 to-blue-600" delay={240} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <GlassCard className="lg:col-span-2 p-6 animate-fade-up">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-lg font-bold text-[var(--lp-ink-900)]">Recent Activity</h2>
            <span className="text-xs text-[var(--lp-ink-700)]/60 flex items-center gap-1"><CalendarClock className="w-3.5 h-3.5" /> Last 50 events</span>
          </div>
          <div className="space-y-3">
            {activity.length === 0 && (
              <p className="text-sm text-[var(--lp-ink-700)]/60 py-8 text-center">No activity yet.</p>
            )}
            {activity.slice(0, 8).map((a) => {
              const meta = TYPE_META[a.type];
              return (
                <div key={a.id} className="flex items-start gap-3 p-3 rounded-xl hover:bg-white/50 transition">
                  <span className={`grid place-items-center w-9 h-9 rounded-lg shrink-0 ${meta.color}`}>
                    <meta.icon className="w-4.5 h-4.5" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-[var(--lp-ink-900)]">{a.message}</p>
                    <p className="text-xs text-[var(--lp-ink-700)]/60 mt-0.5">{a.actor} · {timeAgo(a.timestamp)}</p>
                  </div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--lp-ink-700)]/40">{meta.label}</span>
                </div>
              );
            })}
          </div>
        </GlassCard>

        <div className="space-y-6">
          <GlassCard className="p-6 animate-fade-up">
            <h2 className="font-display text-lg font-bold text-[var(--lp-ink-900)] mb-4">Quick actions</h2>
            <div className="space-y-2.5">
              <Link to="/emergency" className="flex items-center justify-between p-3.5 rounded-xl bg-red-50 hover:bg-red-100 transition group">
                <span className="flex items-center gap-3 text-sm font-semibold text-red-700">
                  <Siren className="w-5 h-5" /> Emergency Search
                </span>
                <ArrowRight className="w-4 h-4 text-red-500 group-hover:translate-x-1 transition" />
              </Link>
              <Link to="/register" className="flex items-center justify-between p-3.5 rounded-xl bg-blue-50 hover:bg-blue-100 transition group">
                <span className="flex items-center gap-3 text-sm font-semibold text-[var(--lp-blue-700)]">
                  <Plus className="w-5 h-5" /> Register Patient
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--lp-blue-500)] group-hover:translate-x-1 transition" />
              </Link>
              <Link to="/admin" className="flex items-center justify-between p-3.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 transition group">
                <span className="flex items-center gap-3 text-sm font-semibold text-indigo-700">
                  <HeartPulse className="w-5 h-5" /> Admin Panel
                </span>
                <ArrowRight className="w-4 h-4 text-indigo-500 group-hover:translate-x-1 transition" />
              </Link>
            </div>
          </GlassCard>

          <GlassCard className="p-6 animate-fade-up">
            <h2 className="font-display text-lg font-bold text-[var(--lp-ink-900)] mb-4">Recent patients</h2>
            <div className="space-y-3">
              {recentPatients.length === 0 && <p className="text-sm text-[var(--lp-ink-700)]/60 py-6 text-center">No patients yet.</p>}
              {recentPatients.map((p) => (
                <Link key={p.id} to={`/patients/${p.id}`} className="flex items-center gap-3 group">
                  <img src={p.faceImage} alt={p.fullName} className="w-10 h-10 rounded-lg object-cover ring-2 ring-white" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[var(--lp-ink-900)] truncate group-hover:text-[var(--lp-blue-700)]">{p.fullName}</p>
                    <p className="text-xs text-[var(--lp-ink-700)]/60">{p.age} yrs · {p.bloodGroup}</p>
                  </div>
                </Link>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
