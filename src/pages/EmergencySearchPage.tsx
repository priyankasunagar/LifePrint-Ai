import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle, ArrowRight, Camera, CheckCircle2, Clock, Droplet, Fingerprint, Phone,
  Pill, ScanFace, Siren, Sparkles, User, XCircle,
} from 'lucide-react';
import { GlassCard } from '@/components/GlassCard';
import { ImageUpload } from '@/components/ImageUpload';
import { biometricSearch } from '@/lib/biometric';
import { getPatients, incrementSearchCount, logActivity } from '@/lib/store';
import { useAuth } from '@/context/AuthContext';
import type { BiometricType, Patient, SearchResult } from '@/types';

type Phase = 'idle' | 'scanning' | 'results';

export function EmergencySearchPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<BiometricType>('face');
  const [image, setImage] = useState('');
  const [phase, setPhase] = useState<Phase>('idle');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const scanTimer = useRef<number | null>(null);

  useEffect(() => () => { if (scanTimer.current) window.clearInterval(scanTimer.current); }, []);

  async function runSearch() {
    if (!image) return;
    setPhase('scanning');
    setResults([]);
    setElapsed(0);
    const start = Date.now();
    if (scanTimer.current) window.clearInterval(scanTimer.current);
    scanTimer.current = window.setInterval(() => setElapsed(Date.now() - start), 50);

    const gallery = getPatients();
    // Simulate compute time for a believable scan
    await new Promise((r) => setTimeout(r, 1800));
    const matches = await biometricSearch(image, tab, gallery);
    if (scanTimer.current) window.clearInterval(scanTimer.current);
    setElapsed(Date.now() - start);

    const count = incrementSearchCount();
    const top = matches[0];
    logActivity({
      type: 'emergency_search',
      message: top
        ? `Emergency search matched patient "${top.patient.fullName}" (${(top.confidence * 100).toFixed(1)}% ${tab} confidence)`
        : `Emergency ${tab} search returned no match (search #${count})`,
      actor: user?.email ?? 'unknown',
    });
    setResults(matches);
    setPhase('results');
  }

  function reset() {
    setPhase('idle');
    setResults([]);
    setImage('');
  }

  return (
    <div className="space-y-6">
      <div className="animate-fade-up">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--lp-ink-900)] flex items-center gap-3">
          <Siren className="w-7 h-7 text-red-500" /> Emergency Search
        </h1>
        <p className="text-sm text-[var(--lp-ink-700)]/70 mt-1">
          Identify an unconscious or unknown patient using face or fingerprint biometrics.
        </p>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* left: upload + scan */}
        <div className="lg:col-span-2 space-y-5">
          <GlassCard className="p-5 animate-fade-up">
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-blue-50 mb-4">
              {(['face', 'fingerprint'] as BiometricType[]).map((t) => {
                const Icon = t === 'face' ? ScanFace : Fingerprint;
                return (
                  <button
                    key={t}
                    onClick={() => { setTab(t); setImage(''); setPhase('idle'); setResults([]); }}
                    className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition ${
                      tab === t ? 'lp-grad-blue text-white shadow-md' : 'text-[var(--lp-blue-700)] hover:bg-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" /> {t === 'face' ? 'Search by Face' : 'Search by Fingerprint'}
                  </button>
                );
              })}
            </div>

            <ImageUpload
              type={tab}
              value={image}
              onChange={(v) => { setImage(v); setPhase('idle'); setResults([]); }}
              label={`Upload ${tab === 'face' ? 'Face' : 'Fingerprint'} Image`}
              hint={tab === 'face' ? 'Capture or upload a photo of the patient\'s face' : 'Upload a fingerprint scan from the bedside scanner'}
            />

            <button
              onClick={runSearch}
              disabled={!image || phase === 'scanning'}
              className="mt-4 w-full flex items-center justify-center gap-2 py-3 rounded-xl lp-grad-blue text-white font-semibold shadow-lg shadow-blue-500/30 hover:-translate-y-0.5 transition disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
            >
              {phase === 'scanning' ? (
                <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin-slow" /> Scanning biometric database…</>
              ) : (
                <><Sparkles className="w-4 h-4" /> Run Emergency Match</>
              )}
            </button>
          </GlassCard>

          <GlassCard className="p-5 animate-fade-up">
            <h3 className="font-display font-bold text-[var(--lp-ink-900)] mb-3 text-sm">Search guidance</h3>
            <ul className="space-y-2 text-xs text-[var(--lp-ink-700)]/70">
              <li className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> Use the clearest available image</li>
              <li className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> Partial matches are still returned for review</li>
              <li className="flex gap-2"><AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" /> Always confirm identity before treatment</li>
            </ul>
          </GlassCard>
        </div>

        {/* right: scan viewport + results */}
        <div className="lg:col-span-3 space-y-5">
          {phase === 'idle' && (
            <GlassCard className="p-10 text-center animate-fade-in min-h-[320px] flex flex-col items-center justify-center">
              <span className="grid place-items-center w-20 h-20 rounded-2xl lp-grad-blue shadow-xl mb-5">
                {tab === 'face' ? <Camera className="w-10 h-10 text-white" /> : <Fingerprint className="w-10 h-10 text-white" />}
              </span>
              <p className="font-display text-lg font-bold text-[var(--lp-ink-900)]">Awaiting biometric input</p>
              <p className="text-sm text-[var(--lp-ink-700)]/60 mt-1 max-w-xs">Upload a {tab} image and run a match to identify the patient.</p>
            </GlassCard>
          )}

          {phase === 'scanning' && (
            <GlassCard className="p-6 animate-fade-in">
              <ScanViewport image={image} type={tab} elapsed={elapsed} />
            </GlassCard>
          )}

          {phase === 'results' && (
            <ResultsView results={results} type={tab} elapsed={elapsed} onReset={reset} onOpen={(id) => navigate(`/patients/${id}`)} />
          )}
        </div>
      </div>
    </div>
  );
}

function ScanViewport({ image, type, elapsed }: { image: string; type: BiometricType; elapsed: number }) {
  return (
    <div>
      <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-black">
        <img src={image} alt="probe" className="absolute inset-0 w-full h-full object-cover opacity-90" />
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--lp-blue-500)]/10 via-transparent to-[var(--lp-blue-500)]/20" />
        {/* scan line */}
        <div className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[var(--lp-blue-300)] to-transparent shadow-[0_0_20px_4px_rgba(79,152,251,0.7)] animate-scan" />
        {/* corner brackets */}
        {[
          'top-4 left-4 border-t-2 border-l-2',
          'top-4 right-4 border-t-2 border-r-2',
          'bottom-4 left-4 border-b-2 border-l-2',
          'bottom-4 right-4 border-b-2 border-r-2',
        ].map((c) => (
          <span key={c} className={`absolute w-8 h-8 rounded-sm border-[var(--lp-blue-300)] ${c}`} />
        ))}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3 py-1.5 rounded-lg glass-dark text-white text-xs font-semibold">
          {type === 'face' ? <ScanFace className="w-3.5 h-3.5" /> : <Fingerprint className="w-3.5 h-3.5" />}
          Analyzing {type} biometrics…
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between text-sm">
        <span className="flex items-center gap-2 text-[var(--lp-ink-700)]">
          <span className="w-2.5 h-2.5 rounded-full bg-[var(--lp-blue-500)] animate-pulse" />
          Comparing against national registry
        </span>
        <span className="font-mono text-xs text-[var(--lp-ink-700)]/60">{(elapsed / 1000).toFixed(2)}s</span>
      </div>
      <div className="mt-3 h-1.5 rounded-full bg-blue-100 overflow-hidden">
        <div className="h-full lp-grad-blue animate-pulse" style={{ width: '72%' }} />
      </div>
    </div>
  );
}

function ResultsView({
  results, type, elapsed, onReset, onOpen,
}: {
  results: SearchResult[]; type: BiometricType; elapsed: number; onReset: () => void; onOpen: (id: string) => void;
}) {
  const top = results[0];
  const matched = !!top && top.confidence >= 0.72;

  if (!top) {
    return (
      <GlassCard className="p-10 text-center animate-scale-in min-h-[320px] flex flex-col items-center justify-center">
        <span className="grid place-items-center w-20 h-20 rounded-2xl bg-amber-50 text-amber-600 mb-4">
          <XCircle className="w-10 h-10" />
        </span>
        <p className="font-display text-lg font-bold text-[var(--lp-ink-900)]">No match found</p>
        <p className="text-sm text-[var(--lp-ink-700)]/60 mt-1 max-w-sm">
          The {type} image did not match any record in the registry. Consider re-capturing or registering a new patient.
        </p>
        <p className="text-xs font-mono text-[var(--lp-ink-700)]/50 mt-4 flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {(elapsed / 1000).toFixed(2)}s</p>
        <button onClick={onReset} className="mt-6 px-5 py-2.5 rounded-lg lp-grad-blue text-white text-sm font-semibold shadow-lg">New search</button>
      </GlassCard>
    );
  }

  return (
    <div className="space-y-5 animate-scale-in">
      <MatchBanner top={top} elapsed={elapsed} matched={matched} type={type} />
      <PatientMatchCard result={top} onOpen={() => onOpen(top.patient.id)} />
      {results.length > 1 && (
        <GlassCard className="p-5">
          <h3 className="font-display font-bold text-[var(--lp-ink-900)] mb-3 text-sm">Other possible matches</h3>
          <div className="space-y-2">
            {results.slice(1, 4).map((r) => (
              <button key={r.patient.id} onClick={() => onOpen(r.patient.id)} className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/60 transition text-left">
                <img src={r.patient.faceImage} alt={r.patient.fullName} className="w-10 h-10 rounded-lg object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[var(--lp-ink-900)] truncate">{r.patient.fullName}</p>
                  <p className="text-xs text-[var(--lp-ink-700)]/60">{r.patient.age} yrs · {r.patient.bloodGroup}</p>
                </div>
                <span className="text-xs font-mono font-semibold text-[var(--lp-blue-700)]">{(r.confidence * 100).toFixed(1)}%</span>
              </button>
            ))}
          </div>
        </GlassCard>
      )}
      <button onClick={onReset} className="flex items-center gap-2 px-5 py-2.5 rounded-lg border border-blue-200 bg-white/70 text-sm font-semibold text-[var(--lp-ink-700)] hover:bg-white">
        Run another search <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}

function MatchBanner({ top, elapsed, matched, type }: { top: SearchResult; elapsed: number; matched: boolean; type: BiometricType }) {
  return (
    <div className={`rounded-2xl p-5 shadow-xl ${matched ? 'lp-grad-blue text-white' : 'glass text-[var(--lp-ink-900)]'}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className={`grid place-items-center w-11 h-11 rounded-xl ${matched ? 'bg-white/20' : 'bg-amber-50 text-amber-600'}`}>
            {matched ? <CheckCircle2 className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
          </span>
          <div>
            <p className={`font-display text-lg font-bold ${matched ? '' : 'text-[var(--lp-ink-900)]'}`}>
              {matched ? 'Match confirmed' : 'Low-confidence match'}
            </p>
            <p className={`text-xs ${matched ? 'text-white/70' : 'text-[var(--lp-ink-700)]/60'}`}>
              {(top.confidence * 100).toFixed(1)}% {type} similarity · {(elapsed / 1000).toFixed(2)}s
            </p>
          </div>
        </div>
        <span className={`px-3 py-1 rounded-lg text-xs font-bold ${matched ? 'bg-white/20' : 'bg-amber-100 text-amber-700'}`}>
          {matched ? 'READY' : 'VERIFY'}
        </span>
      </div>
    </div>
  );
}

function PatientMatchCard({ result, onOpen }: { result: SearchResult; onOpen: () => void }) {
  const p: Patient = result.patient;
  return (
    <GlassCard className="p-6">
      <div className="flex flex-col sm:flex-row gap-5">
        <img src={p.faceImage} alt={p.fullName} className="w-full sm:w-32 h-32 rounded-2xl object-cover ring-2 ring-white shadow-lg" />
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-xl font-bold text-[var(--lp-ink-900)]">{p.fullName}</h3>
              <p className="text-sm text-[var(--lp-ink-700)]/70">{p.age} yrs · {p.gender}</p>
            </div>
            <button onClick={onOpen} className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg lp-grad-blue text-white text-xs font-semibold shadow-md">
              Full record <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <Badge icon={Droplet} label={`Blood ${p.bloodGroup}`} color="bg-red-50 text-red-600" />
            <Badge icon={User} label={p.gender} color="bg-blue-50 text-[var(--lp-blue-700)]" />
            <Badge icon={Phone} label={p.emergencyContact || 'No contact'} color="bg-emerald-50 text-emerald-700" />
          </div>

          <div className="mt-4 grid sm:grid-cols-2 gap-3 text-sm">
            <InfoRow icon={AlertTriangle} label="Allergies" value={p.allergies} danger />
            <InfoRow icon={Pill} label="Medications" value={p.currentMedications} />
            <InfoRow icon={Sparkles} label="Conditions" value={p.diseases} />
            <InfoRow icon={Clock} label="Hospital history" value={p.hospitalHistory} />
          </div>
        </div>
      </div>
    </GlassCard>
  );
}

function Badge({ icon: Icon, label, color }: { icon: React.ElementType; label: string; color: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${color}`}>
      <Icon className="w-3.5 h-3.5" /> {label}
    </span>
  );
}

function InfoRow({ icon: Icon, label, value, danger }: { icon: React.ElementType; label: string; value: string; danger?: boolean }) {
  return (
    <div className={`rounded-xl p-3 ${danger && value ? 'bg-red-50' : 'bg-white/60'}`}>
      <p className={`text-[11px] font-semibold uppercase tracking-wider flex items-center gap-1.5 ${danger && value ? 'text-red-600' : 'text-[var(--lp-ink-700)]/50'}`}>
        <Icon className="w-3.5 h-3.5" /> {label}
      </p>
      <p className={`text-sm mt-1 ${danger && value ? 'text-red-700 font-semibold' : 'text-[var(--lp-ink-900)]'}`}>{value || '—'}</p>
    </div>
  );
}
