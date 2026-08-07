"""
LifePrint AI — CRUD operations for patients, doctors, and activity logs.
"""
import json
from typing import List

from sqlalchemy.orm import Session

from biometric import compute_face_embedding, compute_fingerprint_embedding
from models import ActivityLog, Doctor, Patient
from schemas import PatientCreate, PatientUpdate
from auth import hash_password


# ---------- Activity ----------
def log_activity(db: Session, type_: str, message: str, actor: str = "system") -> None:
    db.add(ActivityLog(type=type_, message=message, actor=actor))
    db.commit()


# ---------- Patient ----------
def get_patients(db: Session, skip: int = 0, limit: int = 100) -> List[Patient]:
    return db.query(Patient).order_by(Patient.created_at.desc()).offset(skip).limit(limit).all()


def get_patient(db: Session, patient_id: int):
    return db.query(Patient).get(patient_id)


def search_patients(db: Session, query: str) -> List[Patient]:
    q = f"%{query.lower()}%"
    return (
        db.query(Patient)
        .filter(
            (Patient.full_name.ilike(q))
            | (Patient.phone.ilike(q))
            | (Patient.blood_group.ilike(q))
        )
        .order_by(Patient.created_at.desc())
        .all()
    )


def create_patient(db: Session, data: PatientCreate, actor: str) -> Patient:
    face_emb = compute_face_embedding(data.face_image) if data.face_image else []
    fp_emb = compute_fingerprint_embedding(data.fingerprint_image) if data.fingerprint_image else []
    patient = Patient(
        full_name=data.full_name, age=data.age, gender=data.gender, blood_group=data.blood_group,
        address=data.address, phone=data.phone, emergency_contact=data.emergency_contact,
        allergies=data.allergies, diseases=data.diseases, current_medications=data.current_medications,
        hospital_history=data.hospital_history, face_image=data.face_image, fingerprint_image=data.fingerprint_image,
        face_embedding=json.dumps(face_emb), fingerprint_embedding=json.dumps(fp_emb),
        registered_by=actor,
    )
    db.add(patient)
    db.commit()
    db.refresh(patient)
    log_activity(db, "registration", f'Registered patient "{patient.full_name}"', actor)
    return patient


def update_patient(db: Session, patient: Patient, data: PatientUpdate) -> Patient:
    face_emb = compute_face_embedding(data.face_image) if data.face_image else json.loads(patient.face_embedding or "[]")
    fp_emb = compute_fingerprint_embedding(data.fingerprint_image) if data.fingerprint_image else json.loads(patient.fingerprint_embedding or "[]")
    for field in ("full_name", "age", "gender", "blood_group", "address", "phone",
                  "emergency_contact", "allergies", "diseases", "current_medications",
                  "hospital_history", "face_image", "fingerprint_image"):
        setattr(patient, field, getattr(data, field))
    patient.face_embedding = json.dumps(face_emb)
    patient.fingerprint_embedding = json.dumps(fp_emb)
    db.commit()
    db.refresh(patient)
    return patient


def delete_patient(db: Session, patient: Patient, actor: str = "admin") -> None:
    name = patient.full_name
    db.delete(patient)
    db.commit()
    log_activity(db, "patient_delete", f'Deleted patient "{name}"', actor)


# ---------- Doctor ----------
def get_doctors(db: Session) -> List[Doctor]:
    return db.query(Doctor).order_by(Doctor.created_at.desc()).all()


def get_doctor(db: Session, doctor_id: int):
    return db.query(Doctor).get(doctor_id)


def create_doctor(db: Session, data) -> Doctor:
    doctor = Doctor(
        full_name=data.full_name, email=data.email, specialty=data.specialty,
        license_number=data.license_number, phone=data.phone, hospital=data.hospital,
        password_hash=hash_password(data.password or "lifeprint"),
    )
    db.add(doctor)
    db.commit()
    db.refresh(doctor)
    log_activity(db, "doctor_added", f'Added doctor "{doctor.full_name}" — {doctor.specialty}', "admin")
    return doctor


def update_doctor(db: Session, doctor: Doctor, data) -> Doctor:
    for field in ("full_name", "email", "specialty", "license_number", "phone", "hospital"):
        setattr(doctor, field, getattr(data, field))
    if getattr(data, "password", None):
        doctor.password_hash = hash_password(data.password)
    db.commit()
    db.refresh(doctor)
    return doctor


def delete_doctor(db: Session, doctor: Doctor) -> None:
    db.delete(doctor)
    db.commit()
