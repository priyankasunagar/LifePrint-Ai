"""
LifePrint AI — Database models (SQLAlchemy).
SQLite today, trivially upgradable to PostgreSQL by changing DATABASE_URL.
"""
from datetime import datetime

from sqlalchemy import Column, DateTime, Integer, String, Text, create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

from config import DATABASE_URL

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},  # SQLite only; safe to remove for Postgres
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class Patient(Base):
    __tablename__ = "patients"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(160), nullable=False, index=True)
    age = Column(Integer, nullable=False)
    gender = Column(String(20), nullable=False)
    blood_group = Column(String(8), nullable=False)
    address = Column(Text, default="")
    phone = Column(String(40), default="")
    emergency_contact = Column(Text, default="")
    allergies = Column(Text, default="")
    diseases = Column(Text, default="")
    current_medications = Column(Text, default="")
    hospital_history = Column(Text, default="")

    # Biometric data stored as base64 data URLs / paths + embedding JSON strings
    face_image = Column(Text, default="")
    fingerprint_image = Column(Text, default="")
    face_embedding = Column(Text, default="[]")          # JSON list of floats
    fingerprint_embedding = Column(Text, default="[]")   # JSON list of floats

    registered_by = Column(String(160), default="system")
    created_at = Column(DateTime, default=datetime.utcnow)


class Doctor(Base):
    __tablename__ = "doctors"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(160), nullable=False, index=True)
    email = Column(String(160), unique=True, nullable=False, index=True)
    specialty = Column(String(120), default="")
    license_number = Column(String(60), default="")
    phone = Column(String(40), default="")
    hospital = Column(String(160), default="")
    password_hash = Column(String(256), default="")
    created_at = Column(DateTime, default=datetime.utcnow)


class AdminUser(Base):
    __tablename__ = "admin_users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(160), nullable=False)
    email = Column(String(160), unique=True, nullable=False, index=True)
    password_hash = Column(String(256), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class ActivityLog(Base):
    __tablename__ = "activity_logs"

    id = Column(Integer, primary_key=True, index=True)
    type = Column(String(40), nullable=False)  # registration | emergency_search | doctor_added | login | ...
    message = Column(Text, nullable=False)
    actor = Column(String(160), default="system")
    timestamp = Column(DateTime, default=datetime.utcnow)


def init_db() -> None:
    """Create all tables and seed default admin + sample doctors if empty."""
    Base.metadata.create_all(bind=engine)
    _seed_defaults()


def _seed_defaults() -> None:
    from passlib.context import CryptContext

    pwd = CryptContext(schemes=["bcrypt"], deprecated="auto")
    db = SessionLocal()
    try:
        if not db.query(AdminUser).first():
            db.add(AdminUser(
                full_name="System Administrator",
                email="admin@lifeprint.ai",
                password_hash=pwd.hash("lifeprint"),
            ))
        if not db.query(Doctor).first():
            db.add_all([
                Doctor(full_name="Dr. Priya Nair", email="priya.nair@lifeprint.ai",
                       specialty="Emergency Medicine", license_number="KMC-78421",
                       phone="+91 98456 11200", hospital="City General Hospital",
                       password_hash=pwd.hash("lifeprint")),
                Doctor(full_name="Dr. Samuel Lee", email="samuel.lee@lifeprint.ai",
                       specialty="Trauma Surgery", license_number="DLH-55209",
                       phone="+91 99887 33410", hospital="City General Hospital",
                       password_hash=pwd.hash("lifeprint")),
            ])
        db.commit()
    finally:
        db.close()
