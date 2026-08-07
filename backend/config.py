"""Application configuration."""
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# SQLite by default. For PostgreSQL, set DATABASE_URL=postgresql+psycopg2://user:pass@host/db
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{os.path.join(BASE_DIR, 'lifeprint.db')}")

# JWT
SECRET_KEY = os.getenv("SECRET_KEY", "lifeprint-dev-secret-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 12  # 12 hours

# Biometric matching
FACE_MATCH_THRESHOLD = float(os.getenv("FACE_MATCH_THRESHOLD", "0.55"))
FINGERPRINT_MATCH_THRESHOLD = float(os.getenv("FINGERPRINT_MATCH_THRESHOLD", "0.50"))
EMBEDDING_DIM = 128
