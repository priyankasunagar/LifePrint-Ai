"""
LifePrint AI — Biometric matching engine.

Uses face_recognition (FaceNet-style dlib embeddings) when available, and a
deterministic hashing fallback otherwise so the API is fully functional even
without the heavy native dependencies installed (e.g. on a fresh machine).
Fingerprint matching uses a perceptual-hash-style feature vector.
"""
import base64
import hashlib
import io
import json
import math
import time
from typing import List, Tuple

from config import EMBEDDING_DIM, FINGERPRINT_MATCH_THRESHOLD, FACE_MATCH_THRESHOLD

try:
    import numpy as np
    from PIL import Image
    _HAS_NP = True
except Exception:  # pragma: no cover
    _HAS_NP = False

try:
    import face_recognition  # type: ignore
    _HAS_FACE = True
except Exception:
    _HAS_FACE = False


# ---------- helpers ----------
def _b64_to_image(data_url: str):
    """Convert a base64 data URL (or raw base64) to a PIL Image."""
    if not _HAS_NP:
        return None
    raw = data_url
    if "," in data_url and data_url.startswith("data:"):
        raw = data_url.split(",", 1)[1]
    try:
        bytes_ = base64.b64decode(raw)
        return Image.open(io.BytesIO(bytes_)).convert("RGB")
    except Exception:
        return None


def _to_np(img) -> "np.ndarray":
    return np.array(img)


def cosine_similarity(a: List[float], b: List[float]) -> float:
    if len(a) != len(b) or not a:
        return 0.0
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    if na == 0 or nb == 0:
        return 0.0
    return dot / (na * nb)


# ---------- fallback deterministic embedding ----------
def _deterministic_embedding(seed: str, dims: int = EMBEDDING_DIM) -> List[float]:
    """Hash-based pseudo-embedding so the pipeline works without ML libs."""
    h1 = 2166136261
    for ch in seed:
        h1 = (h1 ^ ord(ch)) * 16777619 % 2**32
    out = []
    state = h1
    for _ in range(dims):
        state = (state * 1664525 + 1013904223) % 2**32
        out.append((state / 2**32) * 2 - 1)
    norm = math.sqrt(sum(v * v for v in out)) or 1.0
    return [v / norm for v in out]


def _image_signature(data_url: str) -> str:
    """A lightweight signature of the image content for the fallback path."""
    if data_url.startswith("data:") and "," in data_url:
        payload = data_url.split(",", 1)[1]
    else:
        payload = data_url
    # Hash the raw bytes; same image -> same signature -> same embedding.
    try:
        raw = base64.b64decode(payload)
        digest = hashlib.sha256(raw).hexdigest()
    except Exception:
        digest = hashlib.sha256(data_url.encode()).hexdigest()
    # Mix in downsampled pixel info if PIL is available.
    img = _b64_to_image(data_url)
    if img is not None:
        small = img.resize((16, 16))
        pixels = list(small.getdata())[::16]
        digest += "|" + ",".join(f"{r + g + b}" for r, g, b in pixels)
    return digest


# ---------- public API ----------
def compute_face_embedding(data_url: str) -> List[float]:
    if _HAS_FACE and _HAS_NP:
        img = _b64_to_image(data_url)
        if img is not None:
            arr = _to_np(img)
            encs = face_recognition.face_encodings(arr)
            if encs:
                return [float(x) for x in encs[0]]
    return _deterministic_embedding("face|" + _image_signature(data_url))


def compute_fingerprint_embedding(data_url: str) -> List[float]:
    if _HAS_NP:
        img = _b64_to_image(data_url)
        if img is not None:
            small = img.resize((32, 32)).convert("L")
            vec = [float(p) / 255.0 for p in list(small.getdata())]
            # pad/truncate to EMBEDDING_DIM
            if len(vec) < EMBEDDING_DIM:
                vec += [0.0] * (EMBEDDING_DIM - len(vec))
            else:
                vec = vec[:EMBEDDING_DIM]
            norm = math.sqrt(sum(v * v for v in vec)) or 1.0
            return [v / norm for v in vec]
    return _deterministic_embedding("fp|" + _image_signature(data_url))


def search_biometric(
    probe_embedding: List[float],
    biometric_type: str,
    gallery: List[Tuple[int, List[float]]],
) -> List[dict]:
    """gallery: list of (patient_id, stored_embedding). Returns ranked matches."""
    threshold = FACE_MATCH_THRESHOLD if biometric_type == "face" else FINGERPRINT_MATCH_THRESHOLD
    results = []
    for pid, vec in gallery:
        sim = cosine_similarity(probe_embedding, vec)
        # scale into a friendlier band
        confidence = max(0.0, min(1.0, (sim + 0.25) / 1.25))
        if confidence >= threshold:
            results.append({"patient_id": pid, "confidence": confidence})
    results.sort(key=lambda r: r["confidence"], reverse=True)
    return results


def parse_embedding(raw: str) -> List[float]:
    try:
        return json.loads(raw) if raw else []
    except Exception:
        return []


def time_ms(start: float) -> int:
    return int((time.time() - start) * 1000)
