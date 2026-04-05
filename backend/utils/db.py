"""SQLite user persistence."""

from __future__ import annotations

import sqlite3
from pathlib import Path

_DB_PATH = Path(__file__).resolve().parent.parent / "careai.db"


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(_DB_PATH, timeout=5.0)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA busy_timeout=5000")
    return conn


def _ensure_profile_columns(conn: sqlite3.Connection) -> None:
    cur = conn.execute("PRAGMA table_info(users)")
    existing = {row[1] for row in cur.fetchall()}
    if "display_name" not in existing:
        conn.execute("ALTER TABLE users ADD COLUMN display_name TEXT DEFAULT ''")
    if "phone" not in existing:
        conn.execute("ALTER TABLE users ADD COLUMN phone TEXT DEFAULT ''")


def init_db() -> None:
    with get_connection() as conn:
        conn.execute("PRAGMA journal_mode=WAL")
        conn.execute("PRAGMA busy_timeout=5000")
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT NOT NULL COLLATE NOCASE UNIQUE,
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT (datetime('now'))
            )
            """
        )
        _ensure_profile_columns(conn)
        conn.commit()


def user_public_dict(row: sqlite3.Row) -> dict:
    """Safe JSON-safe user fields for API responses."""
    keys = set(row.keys())
    dn = row["display_name"] if "display_name" in keys and row["display_name"] else ""
    ph = row["phone"] if "phone" in keys and row["phone"] else ""
    return {
        "id": int(row["id"]),
        "email": row["email"],
        "display_name": str(dn).strip() if dn else "",
        "phone": str(ph).strip() if ph else "",
    }


def update_user_profile(user_id: int, display_name: str, phone: str) -> None:
    with get_connection() as conn:
        conn.execute(
            "UPDATE users SET display_name = ?, phone = ? WHERE id = ?",
            (display_name, phone, user_id),
        )
        conn.commit()


def create_user(email: str, password_hash: str) -> int:
    with get_connection() as conn:
        cur = conn.execute(
            "INSERT INTO users (email, password_hash) VALUES (?, ?)",
            (email, password_hash),
        )
        conn.commit()
        return int(cur.lastrowid)


def get_user_by_email(email: str) -> sqlite3.Row | None:
    with get_connection() as conn:
        cur = conn.execute("SELECT * FROM users WHERE email = ?", (email,))
        return cur.fetchone()


def get_user_by_id(user_id: int) -> sqlite3.Row | None:
    with get_connection() as conn:
        cur = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,))
        return cur.fetchone()
