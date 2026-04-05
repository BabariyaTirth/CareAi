"""Auth decorator and lightweight validation helpers."""

from __future__ import annotations

import re
from functools import wraps

from flask import current_app, g, jsonify, request

from utils.jwt_util import decode_access_token

_EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def normalize_email(value: str | None) -> str | None:
    if value is None or not isinstance(value, str):
        return None
    e = value.strip().lower()
    if not e or not _EMAIL_RE.match(e):
        return None
    return e


def validate_password(pw: str | None) -> str | None:
    if pw is None or not isinstance(pw, str):
        return None
    if len(pw) < 8:
        return None
    if len(pw) > 256:
        return None
    return pw


def require_auth(f):
    @wraps(f)
    def wrapped(*args, **kwargs):
        secret = current_app.config.get("JWT_SECRET")
        if not secret:
            return jsonify({"error": "Server auth is not configured."}), 500
        auth = request.headers.get("Authorization", "")
        if not auth.startswith("Bearer "):
            return jsonify({"error": "Missing or invalid Authorization header."}), 401
        token = auth[7:].strip()
        if not token:
            return jsonify({"error": "Missing bearer token."}), 401
        try:
            payload = decode_access_token(token, secret)
            user_id = int(payload["sub"])
            email = str(payload.get("email", ""))
        except Exception:
            return jsonify({"error": "Invalid or expired token."}), 401
        g.current_user_id = user_id
        g.current_user_email = email
        return f(*args, **kwargs)

    return wrapped
