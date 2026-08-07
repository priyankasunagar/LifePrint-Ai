import type { ActivityLog, Doctor, Patient } from '@/types';

const PATIENTS_KEY = 'lp_patients_v1';
const DOCTORS_KEY = 'lp_doctors_v1';
const ACTIVITY_KEY = 'lp_activity_v1';
const SEARCHES_KEY = 'lp_search_count_v1';

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore quota */
  }
}

export function uid(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

/** Deterministic embedding generator — simulates FaceNet/InsightFace feature vectors.
 *  Same image bytes always produce the same vector, so "matching" behaves realistically. */
export function generateEmbedding(seed: string, dims = 64): number[] {
  let h1 = 2166136261;
  let h2 = 40503;
  for (let i = 0; i < seed.length; i++) {
    const c = seed.charCodeAt(i);
    h1 = (h1 ^ c) * 16777619;
    h2 = (h2 + c * 2654435761) % 2305843009213693951;
  }
  const rand = () => {
    h1 = (h1 * 1664525 + 1013904223) | 0;
    h2 = (h2 * 22695477 + 1) | 0;
    return ((h1 >>> 0) * (h2 >>> 0)) / 1.8446744e19;
  };
  const vec: number[] = [];
  for (let i = 0; i < dims; i++) vec.push(rand() * 2 - 1);
  const norm = Math.sqrt(vec.reduce((s, v) => s + v * v, 0)) || 1;
  return vec.map((v) => v / norm);
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) return 0;
  let dot = 0;
  for (let i = 0; i < a.length; i++) dot += a[i] * b[i];
  return dot;
}

/** Inject tiny noise so an uploaded "probe" image doesn't perfectly equal the stored gallery vector. */
export function addNoise(vec: number[], magnitude = 0.04): number[] {
  const out = vec.map((v) => v + (Math.random() * 2 - 1) * magnitude);
  const norm = Math.sqrt(out.reduce((s, v) => s + v * v, 0)) || 1;
  return out.map((v) => v / norm);
}

// ---- Patients ----

export function getPatients(): Patient[] {
  return read<Patient[]>(PATIENTS_KEY, []);
}

export function savePatients(list: Patient[]): void {
  write(PATIENTS_KEY, list);
}

export function getPatientById(id: string): Patient | undefined {
  return getPatients().find((p) => p.id === id);
}

export function addPatient(patient: Patient): void {
  const list = getPatients();
  list.unshift(patient);
  savePatients(list);
}

export function updatePatient(updated: Patient): void {
  const list = getPatients().map((p) => (p.id === updated.id ? updated : p));
  savePatients(list);
}

export function deletePatient(id: string): void {
  savePatients(getPatients().filter((p) => p.id !== id));
}

// ---- Doctors ----

export function getDoctors(): Doctor[] {
  return read<Doctor[]>(DOCTORS_KEY, []);
}

export function saveDoctors(list: Doctor[]): void {
  write(DOCTORS_KEY, list);
}

export function addDoctor(doctor: Doctor): void {
  const list = getDoctors();
  list.unshift(doctor);
  saveDoctors(list);
}

export function updateDoctor(updated: Doctor): void {
  saveDoctors(getDoctors().map((d) => (d.id === updated.id ? updated : d)));
}

export function deleteDoctor(id: string): void {
  saveDoctors(getDoctors().filter((d) => d.id !== id));
}

// ---- Activity ----

export function getActivity(): ActivityLog[] {
  return read<ActivityLog[]>(ACTIVITY_KEY, []);
}

export function logActivity(entry: Omit<ActivityLog, 'id' | 'timestamp'>): void {
  const list = getActivity();
  list.unshift({ ...entry, id: uid('act'), timestamp: new Date().toISOString() });
  write(ACTIVITY_KEY, list.slice(0, 50));
}

// ---- Search counter ----

export function getSearchCount(): number {
  return read<number>(SEARCHES_KEY, 0);
}

export function incrementSearchCount(): number {
  const next = getSearchCount() + 1;
  write(SEARCHES_KEY, next);
  return next;
}
