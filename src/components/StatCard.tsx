import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  accent?: string;
  trend?: string;
  delay?: number;
}

export function StatCard({ label, value, icon: Icon, accent = 'lp-grad-blue', trend, delay = 0 }: StatCardProps) {
  const delayStyle = delay ? { animationDelay: `${delay}ms` } : undefined;
  return (
    <div className="glass rounded-2xl p-5 shadow-xl shadow-blue-900/5 animate-fade-up" style={delayStyle}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--lp-ink-700)]/60">{label}</p>
          <p className="mt-2 font-display text-3xl font-bold text-[var(--lp-ink-900)]">{value}</p>
          {trend && <p className="mt-1.5 text-xs font-medium text-emerald-600">{trend}</p>}
        </div>
        <span className={`grid place-items-center w-12 h-12 rounded-xl text-white shadow-lg ${accent}`}>
          <Icon className="w-6 h-6" />
        </span>
      </div>
    </div>
  );
}
