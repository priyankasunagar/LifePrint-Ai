import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Save, UserPlus } from 'lucide-react';
import { GlassCard } from '@/components/GlassCard';
import { ImageUpload } from '@/components/ImageUpload';
import { Modal } from '@/components/Modal';
import { useAuth } from '@/context/AuthContext';
import { addPatient, logActivity, uid } from '@/lib/store';
import { imageToEmbedding } from '@/lib/biometric';
import type { BloodGroup, Gender, Patient } from '@/types';

const BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const GENDERS: Gender[] = ['Male', 'Female', 'Other'];

const inputCls =
  'w-full rounded-lg border border-blue-200 bg-white/70 px-3.5 py-2.5 text-sm text-[var(--lp-ink-900)] outline-none focus:border-[var(--lp-blue-500)] focus:ring-2 focus:ring-[var(--lp-blue-200)] transition';
const labelCls = 'block text-xs font-semibold text-[var(--lp-ink-700)] mb-1.5';

export function RegisterPatientPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    fullName: '', age: '', gender: 'Male' as Gender, bloodGroup: 'O+' as BloodGroup,
    address: '', phone: '', emergencyContact: '', allergies: '', diseases: '',
    currentMedications: '', hospitalHistory: '',
  });
  const [faceImage, setFaceImage] = useState('');
  const [fingerprintImage, setFingerprintImage] = useState('');

  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.fullName || !form.age || !faceImage || !fingerprintImage) return;
    setSaving(true);
    const [faceEmbedding, fingerprintEmbedding] = await Promise.all([
      imageToEmbedding(faceImage),
      imageToEmbedding(fingerprintImage),
    ]);
    const patient: Patient = {
      id: uid('pat'),
      fullName: form.fullName.trim(),
      age: Number(form.age),
      gender: form.gender,
      bloodGroup: form.bloodGroup,
      address: form.address.trim(),
      phone: form.phone.trim(),
      emergencyContact: form.emergencyContact.trim(),
      allergies: form.allergies.trim(),
      diseases: form.diseases.trim(),
      currentMedications: form.currentMedications.trim(),
      hospitalHistory: form.hospitalHistory.trim(),
      faceImage,
      fingerprintImage,
      faceEmbedding,
      fingerprintEmbedding,
      registeredBy: user?.email ?? 'unknown',
      createdAt: new Date().toISOString(),
    };
    addPatient(patient);
    logActivity({ type: 'registration', message: `Registered patient "${patient.fullName}" with full biometric profile`, actor: user?.email ?? 'unknown' });
    setSaving(false);
    setSuccess(true);
  }

  return (
    <div className="space-y-6">
      <div className="animate-fade-up">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--lp-ink-900)] flex items-center gap-3">
          <UserPlus className="w-7 h-7 text-[var(--lp-blue-600)]" /> Patient Registration
        </h1>
        <p className="text-sm text-[var(--lp-ink-700)]/70 mt-1">Enroll a new patient with biometric and medical data</p>
      </div>

      <form onSubmit={submit} className="space-y-6">
        <GlassCard className="p-6 animate-fade-up">
          <h2 className="font-display text-lg font-bold text-[var(--lp-ink-900)] mb-5">Personal information</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2">
              <label className={labelCls}>Full Name *</label>
              <input className={inputCls} value={form.fullName} onChange={(e) => set('fullName', e.target.value)} placeholder="e.g. Aria Sharma" required />
            </div>
            <div>
              <label className={labelCls}>Age *</label>
              <input type="number" min="0" max="130" className={inputCls} value={form.age} onChange={(e) => set('age', e.target.value)} placeholder="34" required />
            </div>
            <div>
              <label className={labelCls}>Gender</label>
              <select className={inputCls} value={form.gender} onChange={(e) => set('gender', e.target.value as Gender)}>
                {GENDERS.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Blood Group</label>
              <select className={inputCls} value={form.bloodGroup} onChange={(e) => set('bloodGroup', e.target.value as BloodGroup)}>
                {BLOOD_GROUPS.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Phone Number</label>
              <input className={inputCls} value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+91 98200 11234" />
            </div>
            <div className="lg:col-span-3">
              <label className={labelCls}>Address</label>
              <input className={inputCls} value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="Street, City, Postal Code" />
            </div>
            <div className="lg:col-span-3">
              <label className={labelCls}>Emergency Contact</label>
              <input className={inputCls} value={form.emergencyContact} onChange={(e) => set('emergencyContact', e.target.value)} placeholder="Name · Phone" />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6 animate-fade-up">
          <h2 className="font-display text-lg font-bold text-[var(--lp-ink-900)] mb-5">Medical information</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Allergies</label>
              <textarea rows={2} className={inputCls} value={form.allergies} onChange={(e) => set('allergies', e.target.value)} placeholder="Penicillin, Sulfa drugs, …" />
            </div>
            <div>
              <label className={labelCls}>Diseases / Conditions</label>
              <textarea rows={2} className={inputCls} value={form.diseases} onChange={(e) => set('diseases', e.target.value)} placeholder="Asthma, Hypertension, …" />
            </div>
            <div>
              <label className={labelCls}>Current Medications</label>
              <textarea rows={2} className={inputCls} value={form.currentMedications} onChange={(e) => set('currentMedications', e.target.value)} placeholder="Metformin 500mg, …" />
            </div>
            <div>
              <label className={labelCls}>Hospital History</label>
              <textarea rows={2} className={inputCls} value={form.hospitalHistory} onChange={(e) => set('hospitalHistory', e.target.value)} placeholder="Previous admissions and treatments" />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6 animate-fade-up">
          <h2 className="font-display text-lg font-bold text-[var(--lp-ink-900)] mb-5">Biometric enrollment</h2>
          <div className="grid md:grid-cols-2 gap-5">
            <ImageUpload type="face" value={faceImage} onChange={setFaceImage} label="Upload Face Image *" hint="A clear, well-lit frontal photo works best" />
            <ImageUpload type="fingerprint" value={fingerprintImage} onChange={setFingerprintImage} label="Upload Fingerprint Image *" hint="High-resolution scan of any finger" />
          </div>
          <p className="mt-3 text-xs text-[var(--lp-ink-700)]/60">
            Both biometrics are required to complete enrollment. Embeddings are generated on capture.
          </p>
        </GlassCard>

        <div className="flex items-center justify-end gap-3">
          <button type="button" onClick={() => navigate('/dashboard')} className="px-5 py-2.5 rounded-lg border border-blue-200 bg-white/70 text-sm font-semibold text-[var(--lp-ink-700)] hover:bg-white">
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || !form.fullName || !form.age || !faceImage || !fingerprintImage}
            className="flex items-center gap-2 px-6 py-2.5 rounded-lg lp-grad-blue text-white text-sm font-semibold shadow-lg shadow-blue-500/30 hover:-translate-y-0.5 transition disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
          >
            {saving ? (
              <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin-slow" /> Generating embeddings…</>
            ) : (
              <><Save className="w-4 h-4" /> Register Patient</>
            )}
          </button>
        </div>
      </form>

      <Modal open={success} onClose={() => setSuccess(false)} title="Patient registered" size="sm">
        <div className="text-center py-2">
          <span className="inline-grid place-items-center w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 mb-4 animate-scale-in">
            <CheckCircle2 className="w-9 h-9" />
          </span>
          <p className="font-display text-lg font-bold text-[var(--lp-ink-900)]">{form.fullName} enrolled</p>
          <p className="text-sm text-[var(--lp-ink-700)]/70 mt-1">Face and fingerprint biometrics stored successfully.</p>
          <div className="mt-6 flex gap-3">
            <button onClick={() => { setSuccess(false); navigate('/dashboard'); }} className="flex-1 py-2.5 rounded-lg border border-blue-200 bg-white/70 text-sm font-semibold text-[var(--lp-ink-700)] hover:bg-white">
              Back to dashboard
            </button>
            <button onClick={() => { setSuccess(false); navigate('/emergency'); }} className="flex-1 py-2.5 rounded-lg lp-grad-blue text-white text-sm font-semibold shadow-lg">
              Run a search
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
