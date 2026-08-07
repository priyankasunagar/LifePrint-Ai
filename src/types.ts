export type Gender = 'Male' | 'Female' | 'Other';
export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
export type BiometricType = 'face' | 'fingerprint';
export type Role = 'admin' | 'doctor';

export interface Doctor {
  id: string;
  fullName: string;
  email: string;
  specialty: string;
  licenseNumber: string;
  phone: string;
  hospital: string;
  createdAt: string;
}

export interface Patient {
  id: string;
  fullName: string;
  age: number;
  gender: Gender;
  bloodGroup: BloodGroup;
  address: string;
  phone: string;
  emergencyContact: string;
  allergies: string;
  diseases: string;
  currentMedications: string;
  hospitalHistory: string;
  faceImage: string;
  fingerprintImage: string;
  faceEmbedding: number[];
  fingerprintEmbedding: number[];
  registeredBy: string;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  type: 'registration' | 'emergency_search' | 'doctor_added' | 'login' | 'patient_update' | 'patient_delete';
  message: string;
  actor: string;
  timestamp: string;
}

export interface SearchResult {
  patient: Patient;
  confidence: number;
  matchType: BiometricType;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  hospital?: string;
}
