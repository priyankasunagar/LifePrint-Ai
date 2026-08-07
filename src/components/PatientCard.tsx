import type { Patient } from '@/types';
import { Droplet, Fingerprint, MapPin, Phone, ScanFace } from 'lucide-react';

export function PatientAvatar({ patient, size = 64 }: { patient: Patient; size?: number }) {
  return (
    <img
      src={patient.faceImage}
      alt={patient.fullName}
      style={{ width: size, height: size }}
      className="rounded-xl object-cover ring-2 ring-white shadow-md"
    />
  );
}

export function PatientRow({ patient, onClick }: { patient: Patient; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left glass rounded-xl p-4 flex items-center gap-4 hover:-translate-y-0.5 hover:shadow-xl transition"
    >
      <PatientAvatar patient={patient} size={56} />
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-[var(--lp-ink-900)] truncate">{patient.fullName}</p>
        <p className="text-xs text-[var(--lp-ink-700)]/60 truncate">{patient.age} yrs · {patient.gender} · {patient.phone}</p>
        <div className="flex items-center gap-2 mt-1.5">
          <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-50 text-red-600 text-[11px] font-semibold">
            <Droplet className="w-3 h-3" /> {patient.bloodGroup}
          </span>
          <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 text-[var(--lp-blue-700)] text-[11px] font-semibold">
            <ScanFace className="w-3 h-3" /> Face
          </span>
          <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-600 text-[11px] font-semibold">
            <Fingerprint className="w-3 h-3" /> Print
          </span>
        </div>
      </div>
    </button>
  );
}

export function PatientDetailLine({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <span className="grid place-items-center w-8 h-8 rounded-lg bg-blue-50 text-[var(--lp-blue-600)] shrink-0">
        <Icon className="w-4 h-4" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--lp-ink-700)]/50">{label}</p>
        <p className="text-sm text-[var(--lp-ink-900)] break-words">{value || '—'}</p>
      </div>
    </div>
  );
}

export { MapPin, Phone };
