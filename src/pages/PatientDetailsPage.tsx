import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Activity, AlertTriangle, ArrowLeft, Calendar, Droplet, Fingerprint, MapPin,
  Phone, Pill, ScanFace, Stethoscope, User, Building2,
} from 'lucide-react';
import { GlassCard } from '@/components/GlassCard';
import { getPatientById } from '@/lib/store';
import type { Patient } from '@/types';

export function PatientDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState<Patient | undefined>(undefined);

  useEffect(() => {
    if (id) setPatient(getPatientById(id));
  }, [id]);

  if (!patient) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <p className="font-display text-xl font-bold text-[var(--lp-ink-900)]">Patient not found</p>
        <p className="text-sm text-[var(--lp-ink-700)]/60 mt-2">This record may have been removed.</p>
        <Link to="/admin" className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 rounded-lg lp-grad-blue text-white text-sm font-semibold shadow-lg">
          <ArrowLeft className="w-4 h-4" /> Back to Admin Panel
        </Link>
      </div>
    );
  }

  const p = patient;

  return (
    <div className="space-y-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm font-medium text-[var(--lp-ink-700)] hover:text-[var(--lp-blue-700)] transition animate-fade-up">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      {/* header card */}
      <GlassCard className="overflow-hidden animate-fade-up">
        <div className="lp-grad-ink p-6 sm:p-8 text-white relative">
          <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-[var(--lp-blue-500)]/30 blur-3xl" />
          <div className="relative flex flex-col sm:flex-row gap-6 items-start">
            <img src={p.faceImage} alt={p.fullName} className="w-28 h-28 rounded-2xl object-cover ring-4 ring-white/20 shadow-2xl" />
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-2.5 py-1 rounded-lg bg-red-500/20 text-red-200 text-xs font-semibold flex items-center gap-1.5">
                  <Droplet className="w-3.5 h-3.5" /> {p.bloodGroup}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-white/15 text-white text-xs font-semibold">{p.gender}</span>
                <span className="px-2.5 py-1 rounded-lg bg-white/15 text-white text-xs font-semibold">{p.age} years</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold">{p.fullName}</h1>
              <p className="text-white/60 text-sm mt-1">Patient ID · {p.id}</p>
              <p className="text-white/50 text-xs mt-1 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> Registered {new Date(p.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })} by {p.registeredBy}
              </p>
            </div>
          </div>
        </div>
      </GlassCard>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* medical info */}
        <div className="lg:col-span-2 space-y-6">
          <GlassCard className="p-6 animate-fade-up">
            <h2 className="font-display text-lg font-bold text-[var(--lp-ink-900)] mb-5 flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-[var(--lp-blue-600)]" /> Medical Information
            </h2>
            <div className="grid sm:grid-cols-2 gap-5">
              <Detail icon={AlertTriangle} label="Allergies" value={p.allergies} danger={!!p.allergies} />
              <Detail icon={Activity} label="Diseases / Conditions" value={p.diseases} />
              <Detail icon={Pill} label="Current Medications" value={p.currentMedications} />
              <Detail icon={Building2} label="Hospital History" value={p.hospitalHistory} />
            </div>
          </GlassCard>

          <GlassCard className="p-6 animate-fade-up">
            <h2 className="font-display text-lg font-bold text-[var(--lp-ink-900)] mb-5 flex items-center gap-2">
              <User className="w-5 h-5 text-[var(--lp-blue-600)]" /> Personal & Contact
            </h2>
            <div className="grid sm:grid-cols-2 gap-5">
              <Detail icon={MapPin} label="Address" value={p.address} />
              <Detail icon={Phone} label="Phone Number" value={p.phone} />
              <Detail icon={Phone} label="Emergency Contact" value={p.emergencyContact} />
              <Detail icon={Calendar} label="Age / Gender" value={`${p.age} years · ${p.gender}`} />
            </div>
          </GlassCard>
        </div>

        {/* biometric panel */}
        <div className="space-y-6">
          <GlassCard className="p-6 animate-fade-up">
            <h2 className="font-display text-lg font-bold text-[var(--lp-ink-900)] mb-5 flex items-center gap-2">
              <ScanFace className="w-5 h-5 text-[var(--lp-blue-600)]" /> Biometric Data
            </h2>
            <div className="space-y-4">
              <BiometricBox icon={ScanFace} label="Face Image" image={p.faceImage} />
              <BiometricBox icon={Fingerprint} label="Fingerprint" image={p.fingerprintImage} />
              <div className="rounded-xl bg-blue-50 p-3 text-xs text-[var(--lp-blue-700)]">
                <p className="font-semibold mb-1">Embedding vectors</p>
                <p className="font-mono text-[10px] text-[var(--lp-ink-700)]/60">
                  Face: {p.faceEmbedding.length}-dim · Print: {p.fingerprintEmbedding.length}-dim
                </p>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="p-6 animate-fade-up">
            <h2 className="font-display text-base font-bold text-[var(--lp-ink-900)] mb-3">Quick actions</h2>
            <div className="space-y-2">
              <Link to="/emergency" className="block w-full text-center py-2.5 rounded-lg bg-red-50 text-red-600 text-sm font-semibold hover:bg-red-100 transition">
                Run emergency match
              </Link>
              <Link to="/admin" className="block w-full text-center py-2.5 rounded-lg lp-grad-blue text-white text-sm font-semibold shadow-md hover:-translate-y-0.5 transition">
                Manage in Admin Panel
              </Link>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}

function Detail({ icon: Icon, label, value, danger }: { icon: React.ElementType; label: string; value: string; danger?: boolean }) {
  return (
    <div className={`rounded-xl p-4 ${danger ? 'bg-red-50 border border-red-100' : 'bg-white/60 border border-blue-100/50'}`}>
      <p className={`text-[11px] font-semibold uppercase tracking-wider flex items-center gap-1.5 ${danger ? 'text-red-600' : 'text-[var(--lp-ink-700)]/50'}`}>
        <Icon className="w-3.5 h-3.5" /> {label}
      </p>
      <p className={`text-sm mt-1.5 break-words ${danger ? 'text-red-700 font-semibold' : 'text-[var(--lp-ink-900)]'}`}>{value || '—'}</p>
    </div>
  );
}

function BiometricBox({ icon: Icon, label, image }: { icon: React.ElementType; label: string; image: string }) {
  return (
    <div>
      <p className="text-xs font-semibold text-[var(--lp-ink-700)] mb-1.5 flex items-center gap-1.5">
        <Icon className="w-4 h-4 text-[var(--lp-blue-600)]" /> {label}
      </p>
      <div className="rounded-xl overflow-hidden bg-[var(--lp-ink-900)] aspect-[4/3]">
        <img src={image} alt={label} className="w-full h-full object-cover" />
      </div>
    </div>
  );
}
