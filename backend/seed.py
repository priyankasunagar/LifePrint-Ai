"""Seed script — populate sample patients with biometric embeddings for local dev."""
import json

from biometric import compute_face_embedding, compute_fingerprint_embedding
from database import SessionLocal
from models import Patient, init_db

SAMPLE = [
    {
        "full_name": "Aria Sharma", "age": 34, "gender": "Female", "blood_group": "O+",
        "address": "412 Maple Avenue, Bandra West, Mumbai 400050", "phone": "+91 98200 11234",
        "emergency_contact": "Rohan Sharma · +91 98200 55678", "allergies": "Penicillin, Sulfa drugs",
        "diseases": "Asthma, Hypothyroidism", "current_medications": "Salbutamol inhaler, Thyronorm 50mcg",
        "hospital_history": "2023 — Lilavati Hospital (asthma); 2022 — Hinduja Hospital (thyroid)",
    },
    {
        "full_name": "Marcus Chen", "age": 52, "gender": "Male", "blood_group": "A-",
        "address": "88 Riverside Drive, Sector 14, Noida 201301", "phone": "+91 99100 33421",
        "emergency_contact": "Lina Chen · +91 99100 78900", "allergies": "Aspirin",
        "diseases": "Type 2 Diabetes, Hypertension", "current_medications": "Metformin 500mg, Telma 40mg",
        "hospital_history": "2024 — Fortis Noida (cardiac); 2021 — Max Healthcare (diabetes)",
    },
]


def run():
    init_db()
    db = SessionLocal()
    try:
        if db.query(Patient).first():
            print("Patients already exist — skipping seed.")
            return
        for s in SAMPLE:
            face_sig = f"seed_{s['full_name'].lower().replace(' ', '_')}_face"
            fp_sig = f"seed_{s['full_name'].lower().replace(' ', '_')}_fp"
            p = Patient(
                **s,
                face_image="",
                fingerprint_image="",
                face_embedding=json.dumps(compute_face_embedding(face_sig)),
                fingerprint_embedding=json.dumps(compute_fingerprint_embedding(fp_sig)),
                registered_by="admin@lifeprint.ai",
            )
            db.add(p)
        db.commit()
        print(f"Seeded {len(SAMPLE)} sample patients.")
    finally:
        db.close()


if __name__ == "__main__":
    run()
