import type { ActivityLog, Doctor, Patient } from '@/types';
import { generateEmbedding, getActivity, getDoctors, getPatients, logActivity, saveDoctors, savePatients } from '@/lib/store';

// Seed placeholders — these are remote SVG avatars so no local assets are needed.
const FACE_A = 'https://api.dicebear.com/9.x/personas/svg?seed=LifePrintAria&backgroundColor=b6d8ff';
const FACE_B = 'https://api.dicebear.com/9.x/personas/svg?seed=LifePrintMarcus&backgroundColor=85bcff';
const FACE_C = 'https://api.dicebear.com/9.x/personas/svg?seed=LifePrintNadia&backgroundColor=d9ecff';
const FACE_D = 'https://api.dicebear.com/9.x/personas/svg?seed=LifePrintOwen&backgroundColor=4f98fb';

const FP_A = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><rect width="220" height="220" rx="16" fill="#0a1733"/><g fill="none" stroke="#4f98fb" stroke-width="2" opacity="0.85"><path d="M110 40 C70 40 55 80 55 120 C55 150 70 175 90 180"/><path d="M110 55 C80 55 70 85 70 120 C70 145 80 165 95 170"/><path d="M110 70 C90 70 82 90 82 120 C82 140 88 155 98 160"/><path d="M110 85 C100 85 94 100 94 120 C94 135 98 145 104 150"/></g><text x="110" y="210" font-family="monospace" font-size="11" fill="#85bcff" text-anchor="middle">FINGERPRINT · A</text></svg>`
);
const FP_B = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><rect width="220" height="220" rx="16" fill="#0a1733"/><g fill="none" stroke="#2679f4" stroke-width="2" opacity="0.85"><path d="M110 40 C75 40 60 78 60 118 C60 148 75 172 95 178"/><path d="M110 55 C85 55 73 84 73 118 C73 143 82 162 97 168"/><path d="M110 70 C95 70 86 89 86 118 C86 138 90 152 100 158"/><path d="M110 85 C103 85 98 99 98 118 C98 133 101 143 106 148"/></g><text x="110" y="210" font-family="monospace" font-size="11" fill="#85bcff" text-anchor="middle">FINGERPRINT · B</text></svg>`
);
const FP_C = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><rect width="220" height="220" rx="16" fill="#0a1733"/><g fill="none" stroke="#85bcff" stroke-width="2" opacity="0.85"><path d="M110 42 C72 42 58 80 58 120 C58 150 73 174 93 180"/><path d="M110 57 C82 57 71 86 71 120 C71 145 80 164 96 170"/><path d="M110 72 C92 72 84 92 84 120 C84 140 89 154 99 160"/><path d="M110 87 C101 87 96 101 96 120 C96 135 99 145 105 150"/></g><text x="110" y="210" font-family="monospace" font-size="11" fill="#85bcff" text-anchor="middle">FINGERPRINT · C</text></svg>`
);
const FP_D = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><rect width="220" height="220" rx="16" fill="#0a1733"/><g fill="none" stroke="#4f98fb" stroke-width="2" opacity="0.85"><path d="M110 41 C73 41 59 79 59 119 C59 149 74 173 94 179"/><path d="M110 56 C83 56 72 85 72 119 C72 144 81 163 97 169"/><path d="M110 71 C93 71 85 91 85 119 C85 139 90 153 100 159"/><path d="M110 86 C102 86 97 100 97 119 C97 134 100 144 106 149"/></g><text x="110" y="210" font-family="monospace" font-size="11" fill="#85bcff" text-anchor="middle">FINGERPRINT · D</text></svg>`
);

const SEED_PATIENTS: Patient[] = [
  {
    id: 'pat_seed_001',
    fullName: 'Aria Sharma',
    age: 34,
    gender: 'Female',
    bloodGroup: 'O+',
    address: '412 Maple Avenue, Bandra West, Mumbai 400050',
    phone: '+91 98200 11234',
    emergencyContact: 'Rohan Sharma · +91 98200 55678',
    allergies: 'Penicillin, Sulfa drugs',
    diseases: 'Asthma, Hypothyroidism',
    currentMedications: 'Salbutamol inhaler, Thyronorm 50mcg',
    hospitalHistory: '2023 — Lilavati Hospital (asthma exacerbation); 2022 — Hinduja Hospital (thyroid workup)',
    faceImage: FACE_A,
    fingerprintImage: FP_A,
    faceEmbedding: generateEmbedding('seed_aria_face_v3'),
    fingerprintEmbedding: generateEmbedding('seed_aria_fp_v3'),
    registeredBy: 'admin@lifeprint.ai',
    createdAt: new Date(Date.now() - 86400000 * 9).toISOString(),
  },
  {
    id: 'pat_seed_002',
    fullName: 'Marcus Chen',
    age: 52,
    gender: 'Male',
    bloodGroup: 'A-',
    address: '88 Riverside Drive, Sector 14, Noida 201301',
    phone: '+91 99100 33421',
    emergencyContact: 'Lina Chen · +91 99100 78900',
    allergies: 'Aspirin',
    diseases: 'Type 2 Diabetes, Hypertension',
    currentMedications: 'Metformin 500mg, Telma 40mg',
    hospitalHistory: '2024 — Fortis Noida (cardiac checkup); 2021 — Max Healthcare (diabetes management)',
    faceImage: FACE_B,
    fingerprintImage: FP_B,
    faceEmbedding: generateEmbedding('seed_marcus_face_v3'),
    fingerprintEmbedding: generateEmbedding('seed_marcus_fp_v3'),
    registeredBy: 'admin@lifeprint.ai',
    createdAt: new Date(Date.now() - 86400000 * 16).toISOString(),
  },
  {
    id: 'pat_seed_003',
    fullName: 'Nadia Okonkwo',
    age: 28,
    gender: 'Female',
    bloodGroup: 'B+',
    address: '21 Kingsway, Lekki Phase 1, Lagos',
    phone: '+234 803 555 1212',
    emergencyContact: 'David Okonkwo · +234 803 555 9090',
    allergies: 'No known allergies',
    diseases: 'Sickle cell trait',
    currentMedications: 'Folic acid 5mg',
    hospitalHistory: '2023 — Lekki General (routine screening); 2020 — St Nicholas (crisis management)',
    faceImage: FACE_C,
    fingerprintImage: FP_C,
    faceEmbedding: generateEmbedding('seed_nadia_face_v3'),
    fingerprintEmbedding: generateEmbedding('seed_nadia_fp_v3'),
    registeredBy: 'admin@lifeprint.ai',
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
  },
  {
    id: 'pat_seed_004',
    fullName: 'Owen Whitfield',
    age: 67,
    gender: 'Male',
    bloodGroup: 'AB+',
    address: '7 Cathedral Road, Anna Salai, Chennai 600086',
    phone: '+91 94440 22118',
    emergencyContact: 'Grace Whitfield · +91 94440 77655',
    allergies: 'NSAIDs, Contrast dye',
    diseases: 'Coronary artery disease, CKD stage 2',
    currentMedications: 'Atorvastatin 20mg, Clopidogrel 75mg, Metoprolol 25mg',
    hospitalHistory: '2024 — Apollo Chennai (stent placement); 2023 — MIOT (renal assessment)',
    faceImage: FACE_D,
    fingerprintImage: FP_D,
    faceEmbedding: generateEmbedding('seed_owen_face_v3'),
    fingerprintEmbedding: generateEmbedding('seed_owen_fp_v3'),
    registeredBy: 'admin@lifeprint.ai',
    createdAt: new Date(Date.now() - 86400000 * 21).toISOString(),
  },
];

const SEED_DOCTORS: Doctor[] = [
  {
    id: 'doc_seed_001',
    fullName: 'Dr. Priya Nair',
    email: 'priya.nair@lifeprint.ai',
    specialty: 'Emergency Medicine',
    licenseNumber: 'KMC-78421',
    phone: '+91 98456 11200',
    hospital: 'City General Hospital',
    createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
  },
  {
    id: 'doc_seed_002',
    fullName: 'Dr. Samuel Lee',
    email: 'samuel.lee@lifeprint.ai',
    specialty: 'Trauma Surgery',
    licenseNumber: 'DLH-55209',
    phone: '+91 99887 33410',
    hospital: 'City General Hospital',
    createdAt: new Date(Date.now() - 86400000 * 22).toISOString(),
  },
  {
    id: 'doc_seed_003',
    fullName: 'Dr. Amara Bello',
    email: 'amara.bello@lifeprint.ai',
    specialty: 'Critical Care',
    licenseNumber: 'LGH-33980',
    phone: '+234 805 222 4141',
    hospital: 'National Referral Centre',
    createdAt: new Date(Date.now() - 86400000 * 12).toISOString(),
  },
];

const SEED_ACTIVITY: ActivityLog[] = [
  { id: 'act_seed_1', type: 'registration', message: 'Registered patient "Owen Whitfield" with full biometric profile', actor: 'admin@lifeprint.ai', timestamp: new Date(Date.now() - 86400000 * 21).toISOString() },
  { id: 'act_seed_2', type: 'doctor_added', message: 'Added doctor "Dr. Amara Bello" — Critical Care', actor: 'admin@lifeprint.ai', timestamp: new Date(Date.now() - 86400000 * 12).toISOString() },
  { id: 'act_seed_3', type: 'emergency_search', message: 'Emergency search matched patient "Nadia Okonkwo" (96.4% face confidence)', actor: 'priya.nair@lifeprint.ai', timestamp: new Date(Date.now() - 3600000 * 5).toISOString() },
  { id: 'act_seed_4', type: 'login', message: 'Admin signed in', actor: 'admin@lifeprint.ai', timestamp: new Date(Date.now() - 3600000 * 2).toISOString() },
];

let seeded = false;
export function seedIfEmpty(): void {
  if (seeded) return;
  seeded = true;
  if (getPatients().length === 0) {
    savePatients(SEED_PATIENTS);
    localStorage.setItem('lp_activity_v1', JSON.stringify(SEED_ACTIVITY));
  }
  if (getDoctors().length === 0) {
    saveDoctors(SEED_DOCTORS);
  }
  void getActivity;
  void logActivity;
}
