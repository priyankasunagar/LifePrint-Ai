"""
LifePrint AI — Pydantic schemas (request/response models).
"""
from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, EmailStr, Field


# ---------- Auth ----------
class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str  # admin | doctor
    name: str
    email: str


# ---------- Patient ----------
class PatientBase(BaseModel):
    full_name: str = Field(..., min_length=1, max_length=160)
    age: int = Field(..., ge=0, le=130)
    gender: str
    blood_group: str
    address: str = ""
    phone: str = ""
    emergency_contact: str = ""
    allergies: str = ""
    diseases: str = ""
    current_medications: str = ""
    hospital_history: str = ""
    face_image: str = ""        # base64 data URL
    fingerprint_image: str = ""  # base64 data URL


class PatientCreate(PatientBase):
    pass


class PatientUpdate(PatientBase):
    pass


class PatientOut(PatientBase):
    id: int
    face_embedding: List[float] = []
    fingerprint_embedding: List[float] = []
    registered_by: str
    created_at: datetime

    class Config:
        from_attributes = True


# ---------- Doctor ----------
class DoctorBase(BaseModel):
    full_name: str
    email: EmailStr
    specialty: str = ""
    license_number: str = ""
    phone: str = ""
    hospital: str = ""


class DoctorCreate(DoctorBase):
    password: str = "lifeprint"


class DoctorUpdate(DoctorBase):
    password: Optional[str] = None


class DoctorOut(DoctorBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


# ---------- Activity ----------
class ActivityOut(BaseModel):
    id: int
    type: str
    message: str
    actor: str
    timestamp: datetime

    class Config:
        from_attributes = True


# ---------- Search ----------
class SearchRequest(BaseModel):
    biometric_type: str = Field(..., pattern="^(face|fingerprint)$")
    image: str  # base64 data URL


class MatchResult(BaseModel):
    patient: PatientOut
    confidence: float
    match_type: str


class SearchResponse(BaseModel):
    matches: List[MatchResult]
    elapsed_ms: int
    total_compared: int


# ---------- Dashboard ----------
class DashboardStats(BaseModel):
    total_patients: int
    emergency_searches: int
    registered_doctors: int
    biometric_records: int
    recent_activity: List[ActivityOut]
