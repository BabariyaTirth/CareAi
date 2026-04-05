"""
Reset a user's password in careai.db (local dev / demo recovery).

Usage (from folder CareAI/backend):
  python scripts/reset_password.py babariyatirth@gmail.com YourNewPass8chars

Requires password length >= 8 (same rule as sign-up).
"""

from __future__ import annotations

import sqlite3
import sys
from pathlib import Path

BACKEND = Path(__file__).resolve().parent.parent
DB = BACKEND / "careai.db"


def main() -> None:
    if len(sys.argv) != 3:
        print("Usage: python scripts/reset_password.py <email> <new_password>")
        sys.exit(1)
    email = sys.argv[1].strip().lower()
    password = sys.argv[2]
    if len(password) < 8:
        print("Password must be at least 8 characters.")
        sys.exit(1)

    sys.path.insert(0, str(BACKEND))
    from werkzeug.security import generate_password_hash

    h = generate_password_hash(password)
    conn = sqlite3.connect(DB)
    cur = conn.execute("UPDATE users SET password_hash = ? WHERE email = ?", (h, email))
    conn.commit()
    if cur.rowcount == 0:
        print(f"No user found with email: {email}")
        sys.exit(1)
    print(f"Password updated for {email}")


if __name__ == "__main__":
    main()
