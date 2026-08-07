"""
LifePrint AI — FastAPI application entrypoint.

Run:
    uvicorn main:app --reload --port 8000

API docs at http://localhost:8000/docs
"""
import json
import time

from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from auth import authenticate_user, create_access_token, get_current_user, require_admin, require_any_user
from biometric import parse_embedding, search_biometric, compute_face_embedding, compute_fingerprint_embedding
from config import FACE_MATCH_THRESHOLD, FINGERPRINT_MATCH_THRESHOLD
from crud import (
    create_doctor, create_patient, delete_doctor, delete_patient, get_doctor, get_doctors,
    get_patient, get_patients, log_activity, search_patients, update_doctor, update_patient,
)
from database import get_db
from models import ActivityLog, AdminUser, Doctor, Patient, init_db
from schemas import (
    ActivityOut, DashboardStats, DoctorCreate, DoctorOut, DoctorUpdate, LoginRequest,
    MatchResult, PatientCreate, PatientOut, PatientUpdate, SearchRequest, SearchResponse,
    TokenResponse,
)

app = FastAPI(
    title="LifePrint AI API",
    description="AI-powered emergency healthcare patient identification system.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup() -> None:
    init_db()


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "LifePrint AI"}


# ---------- Auth ----------
@app.post("/api/auth/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    role, user = authenticate_user(db, payload.email, payload.password)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token({"sub": str(user.id), "role": role, "email": user.email})
    log_activity(db, "login", f"{role.capitalize()} signed in", user.email)
    return TokenResponse(
        access_token=token, role=role, name=user.full_name, email=user.email,
    )


@app.get("/api/auth/me")
def me(current=Depends(require_any_user)):
    u = current["user"]
    return {"role": current["role"], "id": current["id"], "name": u.full_name, "email": u.email}


# ---------- Dashboard ----------
@app.get("/api/dashboard", response_model=DashboardStats)
def dashboard(db: Session = Depends(get_db), _=Depends(require_any_user)):
    total = db.query(Patient).count()
    doctors = db.query(Doctor).count()
    searches = db.query(ActivityLog).filter(ActivityLog.type == "emergency_search").count()
    recent = db.query(ActivityLog).order_by(ActivityLog.timestamp.desc()).limit(10).all()
    return DashboardStats(
        total_patients=total,
        emergency_searches=searches,
        registered_doctors=doctors,
        biometric_records=total * 2,
        recent_activity=recent,
    )


# ---------- Patients ----------
@app.get("/api/patients", response_model=list[PatientOut])
def list_patients(
    q: str | None = Query(None),
    db: Session = Depends(get_db),
    _=Depends(require_any_user),
):
    if q:
        return search_patients(db, q)
    return get_patients(db)


@app.get("/api/patients/{patient_id}", response_model=PatientOut)
def retrieve_patient(patient_id: int, db: Session = Depends(get_db), _=Depends(require_any_user)):
    p = get_patient(db, patient_id)
    if not p:
        raise HTTPException(status_code=404, detail="Patient not found")
    return p


@app.post("/api/patients", response_model=PatientOut, status_code=201)
def register_patient(
    data: PatientCreate,
    db: Session = Depends(get_db),
    current=Depends(require_any_user),
):
    return create_patient(db, data, current["email"])


@app.put("/api/patients/{patient_id}", response_model=PatientOut)
def edit_patient(
    patient_id: int,
    data: PatientUpdate,
    db: Session = Depends(get_db),
    current=Depends(require_admin),
):
    p = get_patient(db, patient_id)
    if not p:
        raise HTTPException(status_code=404, detail="Patient not found")
    updated = update_patient(db, p, data)
    log_activity(db, "patient_update", f'Updated patient "{updated.full_name}"', current["email"])
    return updated


@app.delete("/api/patients/{patient_id}", status_code=204)
def remove_patient(
    patient_id: int,
    db: Session = Depends(get_db),
    current=Depends(require_admin),
):
    p = get_patient(db, patient_id)
    if not p:
        raise HTTPException(status_code=404, detail="Patient not found")
    delete_patient(db, p, current["email"])


# ---------- Doctors ----------
@app.get("/api/doctors", response_model=list[DoctorOut])
def list_doctors(db: Session = Depends(get_db), _=Depends(require_any_user)):
    return get_doctors(db)


@app.post("/api/doctors", response_model=DoctorOut, status_code=201)
def add_doctor(data: DoctorCreate, db: Session = Depends(get_db), _=Depends(require_admin)):
    return create_doctor(db, data)


@app.put("/api/doctors/{doctor_id}", response_model=DoctorOut)
def edit_doctor(doctor_id: int, data: DoctorUpdate, db: Session = Depends(get_db), _=Depends(require_admin)):
    d = get_doctor(db, doctor_id)
    if not d:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return update_doctor(db, d, data)


@app.delete("/api/doctors/{doctor_id}", status_code=204)
def remove_doctor(doctor_id: int, db: Session = Depends(get_db), _=Depends(require_admin)):
    d = get_doctor(db, doctor_id)
    if not d:
        raise HTTPException(status_code=404, detail="Doctor not found")
    delete_doctor(db, d)


# ---------- Emergency biometric search ----------
@app.post("/api/emergency/search", response_model=SearchResponse)
def emergency_search(
    payload: SearchRequest,
    db: Session = Depends(get_db),
    current=Depends(require_any_user),
):
    start = time.time()
    patients = get_patients(db, limit=10_000)
    if not patients:
        return SearchResponse(matches=[], elapsed_ms=int((time.time() - start) * 1000), total_compared=0)

    if payload.biometric_type == "face":
        probe = compute_face_embedding(payload.image)
        threshold = FACE_MATCH_THRESHOLD
        gallery = [(p.id, parse_embedding(p.face_embedding)) for p in patients]
    else:
        probe = compute_fingerprint_embedding(payload.image)
        threshold = FINGERPRINT_MATCH_THRESHOLD
        gallery = [(p.id, parse_embedding(p.fingerprint_embedding)) for p in patients]

    hits = search_biometric(probe, payload.biometric_type, gallery)

    matches: list[MatchResult] = []
    for hit in hits:
        p = get_patient(db, hit["patient_id"])
        if p:
            matches.append(MatchResult(patient=p, confidence=round(hit["confidence"], 4), match_type=payload.biometric_type))

    elapsed = int((time.time() - start) * 1000)
    top = matches[0] if matches else None
    log_activity(
        db, "emergency_search",
        top.patient.full_name if top else f"No match ({payload.biometric_type} search)",
        current["email"],
    )
    return SearchResponse(matches=matches, elapsed_ms=elapsed, total_compared=len(patients))


# ---------- Activity ----------
@app.get("/api/activity", response_model=list[ActivityOut])
def activity(limit: int = 20, db: Session = Depends(get_db), _=Depends(require_any_user)):
    return db.query(ActivityLog).order_by(ActivityLog.timestamp.desc()).limit(limit).all()


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
