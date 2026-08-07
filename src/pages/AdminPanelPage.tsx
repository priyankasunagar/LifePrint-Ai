import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Edit2, Eye, Fingerprint, Plus, Save, Search, Shield, Stethoscope, Trash2, Users, X,
} from 'lucide-react';
import { GlassCard } from '@/components/GlassCard';
import { Modal } from '@/components/Modal';
import { ImageUploadCompact } from '@/components/ImageUpload';
import { useAuth } from '@/context/AuthContext';
import {
  addDoctor, addPatient, deleteDoctor, deletePatient, generateEmbedding, getDoctors, getPatients,
  logActivity, uid, updateDoctor, updatePatient,
} from '@/lib/store';
import { imageToEmbedding } from '@/lib/biometric';
import type { BloodGroup, Doctor, Gender, Patient } from '@/types';

type AdminTab = 'patients' | 'doctors';

const BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'O-', 'O+'];
const GENDERS: Gender[] = ['Male', 'Female', 'Other'];
const inputCls = 'w-full rounded-lg border border-blue-200 bg-white/70 px-3 py-2 text-sm text-[var(--lp-ink-900)] outline-none focus:border-[var(--lp-blue-500)] focus:ring-2 focus:ring-[var(--lp-blue-200)]';
const labelCls = 'block text-xs font-semibold text-[var(--lp-ink-700)] mb-1';

export function AdminPanelPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<AdminTab>('patients');
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [query, setQuery] = useState('');
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
  const [showPatientModal, setShowPatientModal] = useState(false);
  const [showDoctorModal, setShowDoctorModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ kind: AdminTab; id: string; name: string } | null>(null);

  function refresh() {
    setPatients(getPatients());
    setDoctors(getDoctors());
  }
  useEffect(() => { refresh(); }, []);

  const filteredPatients = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter((p) =>
      p.fullName.toLowerCase().includes(q) ||
      p.phone.toLowerCase().includes(q) ||
      p.bloodGroup.toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q)
    );
  }, [patients, query]);

  function openNewPatient() { setEditingPatient(null); setShowPatientModal(true); }
  function openEditPatient(p: Patient) { setEditingPatient(p); setShowPatientModal(true); }
  function openNewDoctor() { setEditingDoctor(null); setShowDoctorModal(true); }
  function openEditDoctor(d: Doctor) { setEditingDoctor(d); setShowDoctorModal(true); }

  async function savePatient(data: Patient) {
    if (patients.some((p) => p.id === data.id)) {
      updatePatient(data);
      logActivity({ type: 'patient_update', message: `Updated patient "${data.fullName}"`, actor: user?.email ?? 'admin' });
    } else {
      addPatient(data);
      logActivity({ type: 'registration', message: `Registered patient "${data.fullName}"`, actor: user?.email ?? 'admin' });
    }
    refresh();
    setShowPatientModal(false);
  }

  function saveDoctor(data: Doctor) {
    if (doctors.some((d) => d.id === data.id)) {
      updateDoctor(data);
      logActivity({ type: 'doctor_added', message: `Updated doctor "${data.fullName}"`, actor: user?.email ?? 'admin' });
    } else {
      addDoctor(data);
      logActivity({ type: 'doctor_added', message: `Added doctor "${data.fullName}" — ${data.specialty}`, actor: user?.email ?? 'admin' });
    }
    refresh();
    setShowDoctorModal(false);
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    if (deleteTarget.kind === 'patients') {
      const p = patients.find((x) => x.id === deleteTarget.id);
      deletePatient(deleteTarget.id);
      logActivity({ type: 'patient_delete', message: `Deleted patient "${p?.fullName ?? deleteTarget.id}"`, actor: user?.email ?? 'admin' });
    } else {
      deleteDoctor(deleteTarget.id);
      logActivity({ type: 'doctor_added', message: `Removed doctor "${doctors.find((d) => d.id === deleteTarget.id)?.fullName ?? deleteTarget.id}"`, actor: user?.email ?? 'admin' });
    }
    refresh();
    setDeleteTarget(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 animate-fade-up">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--lp-ink-900)] flex items-center gap-3">
            <Shield className="w-7 h-7 text-[var(--lp-blue-600)]" /> Admin Panel
          </h1>
          <p className="text-sm text-[var(--lp-ink-700)]/70 mt-1">Manage patients, doctors, and records</p>
        </div>
        <button
          onClick={tab === 'patients' ? openNewPatient : openNewDoctor}
          className="flex items-center gap-2 px-5 py-2.5 rounded-lg lp-grad-blue text-white text-sm font-semibold shadow-lg shadow-blue-500/30 hover:-translate-y-0.5 transition"
        >
          <Plus className="w-4 h-4" /> {tab === 'patients' ? 'Add Patient' : 'Add Doctor'}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-blue-50 max-w-md animate-fade-up">
        {(['patients', 'doctors'] as AdminTab[]).map((t) => {
          const Icon = t === 'patients' ? Users : Stethoscope;
          return (
            <button key={t} onClick={() => setTab(t)} className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition ${tab === t ? 'lp-grad-blue text-white shadow-md' : 'text-[var(--lp-blue-700)] hover:bg-white'}`}>
              <Icon className="w-4 h-4" /> {t === 'patients' ? 'Patients' : 'Doctors'}
              <span className={`px-1.5 py-0.5 rounded text-[10px] ${tab === t ? 'bg-white/20' : 'bg-blue-100'}`}>{t === 'patients' ? patients.length : doctors.length}</span>
            </button>
          );
        })}
      </div>

      {tab === 'patients' && (
        <div className="animate-fade-up">
          <div className="relative mb-4 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--lp-ink-700)]/40" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, phone, blood group, or ID…" className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-blue-200 bg-white/70 text-sm outline-none focus:border-[var(--lp-blue-500)] focus:ring-2 focus:ring-[var(--lp-blue-200)]" />
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPatients.map((p) => (
              <GlassCard key={p.id} className="p-5 hover:-translate-y-1 transition">
                <div className="flex items-start gap-3">
                  <img src={p.faceImage} alt={p.fullName} className="w-14 h-14 rounded-xl object-cover ring-2 ring-white shadow" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-[var(--lp-ink-900)] truncate">{p.fullName}</p>
                    <p className="text-xs text-[var(--lp-ink-700)]/60">{p.age} yrs · {p.gender}</p>
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <span className="px-1.5 py-0.5 rounded bg-red-50 text-red-600 text-[10px] font-semibold">{p.bloodGroup}</span>
                      <span className="flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-blue-50 text-[var(--lp-blue-700)] text-[10px] font-semibold"><Fingerprint className="w-3 h-3" /> bio</span>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-[var(--lp-ink-700)]/60 mt-3 truncate">📍 {p.address || 'No address'}</p>
                <div className="mt-4 flex items-center gap-2">
                  <Link to={`/patients/${p.id}`} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-blue-50 text-[var(--lp-blue-700)] text-xs font-semibold hover:bg-blue-100 transition">
                    <Eye className="w-3.5 h-3.5" /> View
                  </Link>
                  <button onClick={() => openEditPatient(p)} className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-amber-50 text-amber-700 text-xs font-semibold hover:bg-amber-100 transition">
                    <Edit2 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button onClick={() => setDeleteTarget({ kind: 'patients', id: p.id, name: p.fullName })} className="grid place-items-center w-9 h-9 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </GlassCard>
            ))}
            {filteredPatients.length === 0 && (
              <div className="col-span-full text-center py-16">
                <Users className="w-12 h-12 text-[var(--lp-blue-300)] mx-auto mb-3" />
                <p className="text-sm text-[var(--lp-ink-700)]/60">No patients match your search.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'doctors' && (
        <div className="animate-fade-up grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {doctors.map((d) => (
            <GlassCard key={d.id} className="p-5 hover:-translate-y-1 transition">
              <div className="flex items-start gap-3">
                <span className="grid place-items-center w-14 h-14 rounded-xl lp-grad-blue text-white shadow-lg">
                  <Stethoscope className="w-7 h-7" />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-[var(--lp-ink-900)] truncate">{d.fullName}</p>
                  <p className="text-xs text-[var(--lp-blue-700)] font-medium">{d.specialty}</p>
                  <p className="text-xs text-[var(--lp-ink-700)]/60 mt-1 truncate">{d.hospital}</p>
                </div>
              </div>
              <div className="mt-3 space-y-1 text-xs text-[var(--lp-ink-700)]/70">
                <p className="truncate">{d.email}</p>
                <p>{d.phone} · Lic #{d.licenseNumber}</p>
              </div>
              <div className="mt-4 flex items-center gap-2">
                <button onClick={() => openEditDoctor(d)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-amber-50 text-amber-700 text-xs font-semibold hover:bg-amber-100 transition">
                  <Edit2 className="w-3.5 h-3.5" /> Edit
                </button>
                <button onClick={() => setDeleteTarget({ kind: 'doctors', id: d.id, name: d.fullName })} className="grid place-items-center w-9 h-9 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </GlassCard>
          ))}
          {doctors.length === 0 && (
            <div className="col-span-full text-center py-16">
              <Stethoscope className="w-12 h-12 text-[var(--lp-blue-300)] mx-auto mb-3" />
              <p className="text-sm text-[var(--lp-ink-700)]/60">No doctors registered yet.</p>
            </div>
          )}
        </div>
      )}

      {showPatientModal && (
        <PatientModal
          patient={editingPatient}
          onClose={() => setShowPatientModal(false)}
          onSave={savePatient}
          actorEmail={user?.email ?? 'admin'}
        />
      )}
      {showDoctorModal && (
        <DoctorModal doctor={editingDoctor} onClose={() => setShowDoctorModal(false)} onSave={saveDoctor} />
      )}

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Confirm deletion" size="sm">
        <p className="text-sm text-[var(--lp-ink-700)]">
          Are you sure you want to permanently remove <span className="font-semibold text-[var(--lp-ink-900)]">{deleteTarget?.name}</span>? This action cannot be undone.
        </p>
        <div className="mt-6 flex gap-3">
          <button onClick={() => setDeleteTarget(null)} className="flex-1 py-2.5 rounded-lg border border-blue-200 bg-white/70 text-sm font-semibold text-[var(--lp-ink-700)] hover:bg-white">Cancel</button>
          <button onClick={confirmDelete} className="flex-1 py-2.5 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700">Delete</button>
        </div>
      </Modal>
    </div>
  );
}

function PatientModal({ patient, onClose, onSave, actorEmail }: { patient: Patient | null; onClose: () => void; onSave: (p: Patient) => void; actorEmail: string }) {
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    fullName: patient?.fullName ?? '', age: patient?.age?.toString() ?? '', gender: patient?.gender ?? 'Male',
    bloodGroup: patient?.bloodGroup ?? 'O+', address: patient?.address ?? '', phone: patient?.phone ?? '',
    emergencyContact: patient?.emergencyContact ?? '', allergies: patient?.allergies ?? '', diseases: patient?.diseases ?? '',
    currentMedications: patient?.currentMedications ?? '', hospitalHistory: patient?.hospitalHistory ?? '',
  });
  const [faceImage, setFaceImage] = useState(patient?.faceImage ?? '');
  const [fingerprintImage, setFingerprintImage] = useState(patient?.fingerprintImage ?? '');
  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function save() {
    if (!form.fullName || !form.age) return;
    setSaving(true);
    const faceEmbedding = faceImage ? await imageToEmbedding(faceImage) : patient?.faceEmbedding ?? generateEmbedding(uid('face'));
    const fingerprintEmbedding = fingerprintImage ? await imageToEmbedding(fingerprintImage) : patient?.fingerprintEmbedding ?? generateEmbedding(uid('fp'));
    onSave({
      id: patient?.id ?? uid('pat'),
      fullName: form.fullName.trim(), age: Number(form.age), gender: form.gender as Gender, bloodGroup: form.bloodGroup as BloodGroup,
      address: form.address.trim(), phone: form.phone.trim(), emergencyContact: form.emergencyContact.trim(),
      allergies: form.allergies.trim(), diseases: form.diseases.trim(), currentMedications: form.currentMedications.trim(),
      hospitalHistory: form.hospitalHistory.trim(), faceImage, fingerprintImage, faceEmbedding, fingerprintEmbedding,
      registeredBy: patient?.registeredBy ?? actorEmail, createdAt: patient?.createdAt ?? new Date().toISOString(),
    });
    setSaving(false);
  }

  return (
    <Modal open onClose={onClose} title={patient ? 'Edit Patient' : 'Add Patient'} subtitle="Biometric and medical record" size="lg">
      <div className="space-y-5">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div className="lg:col-span-2"><label className={labelCls}>Full Name</label><input className={inputCls} value={form.fullName} onChange={(e) => set('fullName', e.target.value)} /></div>
          <div><label className={labelCls}>Age</label><input type="number" className={inputCls} value={form.age} onChange={(e) => set('age', e.target.value)} /></div>
          <div><label className={labelCls}>Gender</label><select className={inputCls} value={form.gender} onChange={(e) => set('gender', e.target.value)}>{GENDERS.map((g) => <option key={g}>{g}</option>)}</select></div>
          <div><label className={labelCls}>Blood Group</label><select className={inputCls} value={form.bloodGroup} onChange={(e) => set('bloodGroup', e.target.value)}>{BLOOD_GROUPS.map((b) => <option key={b}>{b}</option>)}</select></div>
          <div><label className={labelCls}>Phone</label><input className={inputCls} value={form.phone} onChange={(e) => set('phone', e.target.value)} /></div>
          <div className="lg:col-span-3"><label className={labelCls}>Address</label><input className={inputCls} value={form.address} onChange={(e) => set('address', e.target.value)} /></div>
          <div className="lg:col-span-3"><label className={labelCls}>Emergency Contact</label><input className={inputCls} value={form.emergencyContact} onChange={(e) => set('emergencyContact', e.target.value)} /></div>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div><label className={labelCls}>Allergies</label><textarea rows={2} className={inputCls} value={form.allergies} onChange={(e) => set('allergies', e.target.value)} /></div>
          <div><label className={labelCls}>Diseases</label><textarea rows={2} className={inputCls} value={form.diseases} onChange={(e) => set('diseases', e.target.value)} /></div>
          <div><label className={labelCls}>Medications</label><textarea rows={2} className={inputCls} value={form.currentMedications} onChange={(e) => set('currentMedications', e.target.value)} /></div>
          <div><label className={labelCls}>Hospital History</label><textarea rows={2} className={inputCls} value={form.hospitalHistory} onChange={(e) => set('hospitalHistory', e.target.value)} /></div>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <ImageUploadCompact type="face" value={faceImage} onChange={setFaceImage} label="Face Image" />
          <ImageUploadCompact type="fingerprint" value={fingerprintImage} onChange={setFingerprintImage} label="Fingerprint" />
        </div>
        <div className="flex gap-3 pt-2">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-lg border border-blue-200 bg-white/70 text-sm font-semibold text-[var(--lp-ink-700)] hover:bg-white flex items-center justify-center gap-1.5"><X className="w-4 h-4" /> Cancel</button>
          <button onClick={save} disabled={saving || !form.fullName} className="flex-1 py-2.5 rounded-lg lp-grad-blue text-white text-sm font-semibold shadow-lg flex items-center justify-center gap-1.5 disabled:opacity-50"><Save className="w-4 h-4" /> {saving ? 'Saving…' : 'Save'}</button>
        </div>
      </div>
    </Modal>
  );
}

function DoctorModal({ doctor, onClose, onSave }: { doctor: Doctor | null; onClose: () => void; onSave: (d: Doctor) => void }) {
  const [form, setForm] = useState({
    fullName: doctor?.fullName ?? '', email: doctor?.email ?? '', specialty: doctor?.specialty ?? '',
    licenseNumber: doctor?.licenseNumber ?? '', phone: doctor?.phone ?? '', hospital: doctor?.hospital ?? '',
  });
  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  function save() {
    if (!form.fullName || !form.email) return;
    onSave({
      id: doctor?.id ?? uid('doc'),
      fullName: form.fullName.trim(), email: form.email.trim(), specialty: form.specialty.trim(),
      licenseNumber: form.licenseNumber.trim(), phone: form.phone.trim(), hospital: form.hospital.trim(),
      createdAt: doctor?.createdAt ?? new Date().toISOString(),
    });
  }

  return (
    <Modal open onClose={onClose} title={doctor ? 'Edit Doctor' : 'Add Doctor'} subtitle="Register a clinician on the platform">
      <div className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-3">
          <div><label className={labelCls}>Full Name</label><input className={inputCls} value={form.fullName} onChange={(e) => set('fullName', e.target.value)} placeholder="Dr. Jane Doe" /></div>
          <div><label className={labelCls}>Email</label><input type="email" className={inputCls} value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="jane@hospital.org" /></div>
          <div><label className={labelCls}>Specialty</label><input className={inputCls} value={form.specialty} onChange={(e) => set('specialty', e.target.value)} placeholder="Emergency Medicine" /></div>
          <div><label className={labelCls}>License Number</label><input className={inputCls} value={form.licenseNumber} onChange={(e) => set('licenseNumber', e.target.value)} placeholder="KMC-XXXXX" /></div>
          <div><label className={labelCls}>Phone</label><input className={inputCls} value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+91 …" /></div>
          <div><label className={labelCls}>Hospital</label><input className={inputCls} value={form.hospital} onChange={(e) => set('hospital', e.target.value)} placeholder="City General Hospital" /></div>
        </div>
        <div className="flex gap-3 pt-2">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-lg border border-blue-200 bg-white/70 text-sm font-semibold text-[var(--lp-ink-700)] hover:bg-white">Cancel</button>
          <button onClick={save} disabled={!form.fullName || !form.email} className="flex-1 py-2.5 rounded-lg lp-grad-blue text-white text-sm font-semibold shadow-lg disabled:opacity-50 flex items-center justify-center gap-1.5"><Save className="w-4 h-4" /> Save</button>
        </div>
      </div>
    </Modal>
  );
}
