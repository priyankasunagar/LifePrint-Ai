"""
LifePrint AI — JWT authentication.
Issues tokens for admin_users and doctors, and provides FastAPI dependencies.
"""
from datetime import datetime, timedelta, timezone
from typing import Optional

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from passlib.context import CryptContext
from sqlalchemy.orm import Session

from config import ACCESS_TOKEN_EXPIRE_MINUTES, ALGORITHM, SECRET_KEY
from database import get_db
from models import AdminUser, Doctor

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode["exp"] = expire
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


def authenticate_user(db: Session, email: str, password: str):
    """Try admin table first, then doctor table. Returns (role, user_object)."""
    admin = db.query(AdminUser).filter(AdminUser.email == email).first()
    if admin and verify_password(password, admin.password_hash):
        return "admin", admin
    doctor = db.query(Doctor).filter(Doctor.email == email).first()
    if doctor and verify_password(password, doctor.password_hash):
        return "doctor", doctor
    return None, None


def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    payload = decode_token(token)
    role = payload.get("role")
    user_id = payload.get("sub")
    if not role or not user_id:
        raise HTTPException(status_code=401, detail="Invalid token payload")

    if role == "admin":
        user = db.query(AdminUser).get(int(user_id))
    else:
        user = db.query(Doctor).get(int(user_id))
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return {"role": role, "user": user, "id": user_id, "email": getattr(user, "email", "")}


def require_admin(current=Depends(get_current_user)):
    if current["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current


def require_any_user(current=Depends(get_current_user)):
    return current
