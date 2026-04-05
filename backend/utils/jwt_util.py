"""JWT access tokens (HS256)."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone

import jwt


def create_access_token(user_id: int, email: str, secret: str, expires_hours: int = 168) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user_id),
        "email": email,
        "iat": now,
        "exp": now + timedelta(hours=expires_hours),
    }
    return jwt.encode(payload, secret, algorithm="HS256")


def decode_access_token(token: str, secret: str) -> dict:
    return jwt.decode(token, secret, algorithms=["HS256"])
