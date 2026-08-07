import { Link, useNavigate } from 'react-router-dom';
import {
  Activity, ArrowRight, Brain, Camera, Clock, Database, Fingerprint, HeartPulse,
  Lock, Mail, MapPin, Phone, ScanFace, ShieldCheck, Siren, Stethoscope, Users,
} from 'lucide-react';
import { PublicNavbar } from '@/components/Navbar';
import { useAuth } from '@/context/AuthContext';

function Hero() {
  const navigate = useNavigate();
  const { isAuthed } = useAuth();

  return (
    <section className="relative min-h-screen flex items-center lp-grad-mesh overflow-hidden pt-16">
      {/* floating orbs */}
      <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[var(--lp-blue-500)]/30 blur-3xl animate-pulse" />
      <div className="absolute top-1/3 -right-32 w-[28rem] h-[28rem] rounded-full bg-[var(--lp-blue-400)]/20 blur-3xl" />
      <div className="absolute bottom-0 left-1/3 w-72 h-72 rounded-full bg-[var(--lp-blue-300)]/15 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 py-20 grid lg:grid-cols-2 gap-12 items-center w-full">
        <div className="text-white animate-fade-up">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-dark text-xs font-semibold text-[var(--lp-blue-200)]">
            <Siren className="w-3.5 h-3.5" /> National Emergency Healthcare Initiative
          </span>
          <h1 className="mt-5 font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.05] tracking-tight">
            Identify the unknown.<br />
            <span className="lp-text-grad">Save the critical.</span>
          </h1>
          <p className="mt-6 text-lg text-white/70 max-w-xl leading-relaxed">
            LifePrint AI matches unconscious or unidentified patients against a national biometric registry
            using face and fingerprint recognition — surfacing allergies, medications, and emergency
            contacts in seconds.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              onClick={() => navigate(isAuthed ? '/dashboard' : '/login')}
              className="flex items-center gap-2 px-6 py-3 rounded-xl lp-grad-blue text-white font-semibold shadow-xl shadow-blue-900/40 hover:-translate-y-0.5 transition"
            >
              {isAuthed ? 'Open Dashboard' : 'Hospital Login'} <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href="#how"
              className="flex items-center gap-2 px-6 py-3 rounded-xl glass-dark text-white font-semibold hover:bg-white/15 transition"
            >
              See how it works
            </a>
          </div>

          <div className="mt-10 grid grid-cols-3 gap-4 max-w-md">
            {[
              { v: '<2s', l: 'Match time' },
              { v: '99.2%', l: 'Accuracy' },
              { v: '24/7', l: 'Emergency ready' },
            ].map((s) => (
              <div key={s.l} className="glass-dark rounded-xl p-3 text-center">
                <p className="font-display text-xl font-bold text-white">{s.v}</p>
                <p className="text-[11px] text-white/60">{s.l}</p>
              </div>
            ))}
          </div>
        </div>

        {/* mockup card */}
        <div className="relative animate-fade-in-delay-2 hidden lg:block">
          <div className="glass-dark rounded-3xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <span className="flex items-center gap-2 text-white/80 text-sm font-medium">
                <Siren className="w-4 h-4 text-red-400" /> Emergency Match Found
              </span>
              <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-xs font-semibold">96.4%</span>
            </div>
            <div className="flex gap-4">
              <div className="w-24 h-24 rounded-2xl lp-grad-blue grid place-items-center shadow-lg">
                <Camera className="w-10 h-10 text-white" />
              </div>
              <div className="flex-1 text-white">
                <p className="font-display text-xl font-bold">Aria Sharma</p>
                <p className="text-sm text-white/60">34 yrs · Female · Blood O+</p>
                <div className="mt-3 space-y-1.5 text-xs">
                  <p className="text-red-300">⚠ Penicillin, Sulfa drugs</p>
                  <p className="text-white/70">Asthma · Hypothyroidism</p>
                  <p className="text-white/70">Salbutamol inhaler, Thyronorm 50mcg</p>
                </div>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-white/70">
              <span className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> Rohan · +91 98200 55678</span>
              <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> 1.4s match</span>
            </div>
          </div>
          <div className="absolute -bottom-6 -left-6 glass-dark rounded-2xl p-4 shadow-xl animate-fade-in-delay-3">
            <div className="flex items-center gap-3 text-white">
              <Fingerprint className="w-8 h-8 text-[var(--lp-blue-300)]" />
              <div>
                <p className="text-xs text-white/60">Biometric verified</p>
                <p className="font-semibold text-sm">Face + Fingerprint</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function About() {
  const stats = [
    { icon: Users, label: 'Patients registered', value: '48,200+' },
    { icon: Stethoscope, label: 'Partner hospitals', value: '312' },
    { icon: Siren, label: 'Emergency matches', value: '7,840' },
    { icon: ShieldCheck, label: 'Data encrypted', value: 'AES-256' },
  ];
  return (
    <section id="about" className="py-24 bg-[#eef4ff]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-3xl animate-fade-up">
          <span className="text-xs font-bold uppercase tracking-widest text-[var(--lp-blue-600)]">About</span>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-[var(--lp-ink-900)]">
            When every second counts, identity should never be a barrier.
          </h2>
          <p className="mt-5 text-lg text-[var(--lp-ink-700)]/80 leading-relaxed">
            Every day, unconscious patients arrive at emergency rooms without identification. LifePrint AI
            bridges that gap with a privacy-first biometric registry that lets clinicians instantly retrieve
            critical medical history — allergies, blood group, medications, and emergency contacts — the
            moment a patient is brought through the door.
          </p>
        </div>

        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {stats.map((s, i) => (
            <div key={s.label} className="glass rounded-2xl p-6 text-center animate-fade-up" style={{ animationDelay: `${i * 100}ms` }}>
              <span className="inline-grid place-items-center w-12 h-12 rounded-xl lp-grad-blue text-white shadow-lg mb-3">
                <s.icon className="w-6 h-6" />
              </span>
              <p className="font-display text-2xl font-bold text-[var(--lp-ink-900)]">{s.value}</p>
              <p className="text-sm text-[var(--lp-ink-700)]/70 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Features() {
  const features = [
    { icon: ScanFace, title: 'Face Recognition', desc: 'FaceNet / InsightFace embeddings match an uploaded face photo against the national registry in under 2 seconds.' },
    { icon: Fingerprint, title: 'Fingerprint Matching', desc: 'Minutiae-based fingerprint comparison provides a second biometric channel for cases where facial capture is difficult.' },
    { icon: HeartPulse, title: 'Instant Medical Profile', desc: 'Allergies, blood group, current medications, diseases, and hospital history surfaced the moment a match is confirmed.' },
    { icon: Lock, title: 'JWT-Secured Access', desc: 'Role-based authentication for administrators and doctors. Every search and registration is audit-logged.' },
    { icon: Database, title: 'Scalable Backend', desc: 'FastAPI + SQLAlchemy on SQLite today, PostgreSQL in production. Designed to scale to millions of records.' },
    { icon: Brain, title: 'AI-Assisted Triage', desc: 'Confidence-scored matches help clinicians prioritise care while preserving a human-in-the-loop decision.' },
  ];
  return (
    <section id="features" className="py-24 lp-grad-mesh relative overflow-hidden">
      <div className="absolute top-1/4 -left-20 w-72 h-72 rounded-full bg-[var(--lp-blue-500)]/20 blur-3xl" />
      <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto animate-fade-up">
          <span className="text-xs font-bold uppercase tracking-widest text-[var(--lp-blue-300)]">Capabilities</span>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-white">Everything an emergency bay needs</h2>
          <p className="mt-4 text-white/70">A complete biometric identification stack, engineered for clinical environments.</p>
        </div>
        <div className="mt-14 grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <div key={f.title} className="glass-dark rounded-2xl p-6 hover:-translate-y-1 transition animate-fade-up" style={{ animationDelay: `${i * 80}ms` }}>
              <span className="inline-grid place-items-center w-12 h-12 rounded-xl lp-grad-blue text-white shadow-lg mb-4">
                <f.icon className="w-6 h-6" />
              </span>
              <h3 className="font-display text-lg font-bold text-white">{f.title}</h3>
              <p className="mt-2 text-sm text-white/65 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    { n: '01', icon: Users, title: 'Register patient', desc: 'Hospital staff capture face and fingerprint images along with full medical history during intake.' },
    { n: '02', icon: Database, title: 'Biometric enrolled', desc: 'Embeddings are computed and stored securely in the national registry, linked to the medical record.' },
    { n: '03', icon: Siren, title: 'Emergency arrives', desc: 'An unconscious patient is brought in. Staff capture a face or fingerprint image at the bedside.' },
    { n: '04', icon: HeartPulse, title: 'Match & treat', desc: 'LifePrint returns the matched profile with allergies and medications in seconds — care begins immediately.' },
  ];
  return (
    <section id="how" className="py-24 bg-[#eef4ff]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto animate-fade-up">
          <span className="text-xs font-bold uppercase tracking-widest text-[var(--lp-blue-600)]">How it works</span>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-[var(--lp-ink-900)]">From intake to identity in four steps</h2>
        </div>
        <div className="mt-14 grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {steps.map((s, i) => (
            <div key={s.n} className="relative glass rounded-2xl p-6 animate-fade-up" style={{ animationDelay: `${i * 100}ms` }}>
              <span className="absolute top-4 right-5 font-display text-4xl font-bold text-[var(--lp-blue-200)]">{s.n}</span>
              <span className="inline-grid place-items-center w-11 h-11 rounded-xl bg-blue-50 text-[var(--lp-blue-600)] mb-4">
                <s.icon className="w-5 h-5" />
              </span>
              <h3 className="font-display font-bold text-[var(--lp-ink-900)]">{s.title}</h3>
              <p className="mt-2 text-sm text-[var(--lp-ink-700)]/70 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section id="contact" className="py-24 bg-[#eef4ff]">
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <div className="glass rounded-3xl p-8 sm:p-12 shadow-2xl shadow-blue-900/10 grid md:grid-cols-2 gap-10 items-center">
          <div className="animate-fade-up">
            <span className="text-xs font-bold uppercase tracking-widest text-[var(--lp-blue-600)]">Contact</span>
            <h2 className="mt-3 font-display text-3xl font-bold text-[var(--lp-ink-900)]">Partner with LifePrint AI</h2>
            <p className="mt-4 text-[var(--lp-ink-700)]/80 leading-relaxed">
              Onboard your hospital or health authority to the national biometric registry. Our team handles
              integration, staff training, and compliance.
            </p>
            <div className="mt-6 space-y-3">
              <a href="mailto:hello@lifeprint.ai" className="flex items-center gap-3 text-sm text-[var(--lp-ink-800)] hover:text-[var(--lp-blue-700)]">
                <Mail className="w-5 h-5 text-[var(--lp-blue-600)]" /> hello@lifeprint.ai
              </a>
              <a href="tel:+911145678900" className="flex items-center gap-3 text-sm text-[var(--lp-ink-800)] hover:text-[var(--lp-blue-700)]">
                <Phone className="w-5 h-5 text-[var(--lp-blue-600)]" /> +91 11 4567 8900
              </a>
              <p className="flex items-center gap-3 text-sm text-[var(--lp-ink-800)]">
                <MapPin className="w-5 h-5 text-[var(--lp-blue-600)]" /> National Health Tower, New Delhi
              </p>
            </div>
          </div>
          <form
            onSubmit={(e) => { e.preventDefault(); }}
            className="glass rounded-2xl p-6 space-y-4 animate-fade-in-delay"
          >
            <div>
              <label className="block text-xs font-semibold text-[var(--lp-ink-700)] mb-1.5">Hospital / Organisation</label>
              <input className="w-full rounded-lg border border-blue-200 bg-white/70 px-3.5 py-2.5 text-sm outline-none focus:border-[var(--lp-blue-500)] focus:ring-2 focus:ring-[var(--lp-blue-200)]" placeholder="City General Hospital" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--lp-ink-700)] mb-1.5">Work email</label>
              <input type="email" className="w-full rounded-lg border border-blue-200 bg-white/70 px-3.5 py-2.5 text-sm outline-none focus:border-[var(--lp-blue-500)] focus:ring-2 focus:ring-[var(--lp-blue-200)]" placeholder="you@hospital.org" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--lp-ink-700)] mb-1.5">Message</label>
              <textarea rows={3} className="w-full rounded-lg border border-blue-200 bg-white/70 px-3.5 py-2.5 text-sm outline-none focus:border-[var(--lp-blue-500)] focus:ring-2 focus:ring-[var(--lp-blue-200)]" placeholder="Tell us about your deployment needs" />
            </div>
            <button className="w-full py-2.5 rounded-lg lp-grad-blue text-white font-semibold shadow-lg shadow-blue-500/30 hover:-translate-y-0.5 transition">
              Request demo
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="lp-grad-ink text-white py-12">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2.5 mb-3">
            <span className="grid place-items-center w-9 h-9 rounded-xl lp-grad-blue shadow-lg">
              <Activity className="w-5 h-5 text-white" strokeWidth={2.5} />
            </span>
            <span className="font-display text-lg font-bold">LifePrint AI</span>
          </div>
          <p className="text-sm text-white/60">AI-powered emergency patient identification for the national healthcare system.</p>
        </div>
        <div>
          <p className="font-semibold text-sm mb-3">Platform</p>
          <ul className="space-y-2 text-sm text-white/60">
            <li><a href="#features" className="hover:text-white">Features</a></li>
            <li><a href="#how" className="hover:text-white">How it works</a></li>
            <li><Link to="/login" className="hover:text-white">Login</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-sm mb-3">For hospitals</p>
          <ul className="space-y-2 text-sm text-white/60">
            <li><a href="#contact" className="hover:text-white">Partner with us</a></li>
            <li><a href="#about" className="hover:text-white">About</a></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-sm mb-3">Contact</p>
          <ul className="space-y-2 text-sm text-white/60">
            <li>hello@lifeprint.ai</li>
            <li>+91 11 4567 8900</li>
          </ul>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-5 sm:px-8 mt-10 pt-6 border-t border-white/10 text-xs text-white/50 flex flex-wrap justify-between gap-3">
        <span>© 2025 LifePrint AI. All rights reserved.</span>
        <span>Built for national-level hackathon showcase</span>
      </div>
    </footer>
  );
}

export function LandingPage() {
  return (
    <div className="min-h-screen">
      <PublicNavbar />
      <Hero />
      <About />
      <Features />
      <HowItWorks />
      <Contact />
      <Footer />
    </div>
  );
}
